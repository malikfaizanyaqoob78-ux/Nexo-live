/**
 * ============================================================================
 * LIVEKIT SERVICE (Go Live, Viewers, Voice Party, Video Calls & PK Battle)
 * Connects via our server-side token route `POST /api/livekit-token`.
 * API Key & Secret are NEVER stored or imported in client code.
 * ============================================================================
 */
import {
  Room,
  RoomEvent,
  Track,
  type LocalAudioTrack,
  type LocalVideoTrack,
  type RemoteParticipant,
  type RemoteTrack,
  type RemoteTrackPublication,
} from "livekit-client";
import { LIVEKIT_URL } from "../config";

export type LiveKitRole = "host" | "viewer" | "guest" | "pk";

export interface LiveKitRemotePeer {
  identity: string;
  name: string;
  isMuted: boolean;
  hasVideo: boolean;
  videoTrack: RemoteTrack | null;
}

export interface LiveKitJoinOptions {
  roomName: string;
  identity: string;
  name: string;
  role: LiveKitRole;
  enableVideo: boolean;
  localVideoEl?: HTMLVideoElement | null;
  remoteVideoContainer?: HTMLElement | null;
  audioContainer?: HTMLElement | null;
  onRemoteVideoCountChange?: (count: number) => void;
  onRemotePeersChange?: (peers: LiveKitRemotePeer[]) => void;
  onParticipantCountChange?: (count: number) => void;
  onDisconnected?: (reason?: string) => void;
  onMediaWarning?: (msg: string) => void;
}

export interface LiveKitJoinResult {
  connected: boolean;
  roomName: string;
  url: string;
  role: LiveKitRole;
  hasLocalVideo: boolean;
  hasLocalAudio: boolean;
  participantCount: number;
  message: string;
  mediaWarning?: string;
}

export function formatLiveKitError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || "Unknown LiveKit error");
  const lower = raw.toLowerCase();
  if (lower.includes("notallowederror") || lower.includes("permission")) {
    return "Camera or microphone permission was denied by the browser.";
  }
  if (lower.includes("notfounderror")) {
    return "No camera or microphone device was found.";
  }
  if (lower.includes("credentials are missing")) {
    return raw;
  }
  return raw;
}

class LiveKitManager {
  private room: Room | null = null;
  private localVideoTrack: LocalVideoTrack | null = null;
  private localAudioTrack: LocalAudioTrack | null = null;
  private remoteVideoEls = new Map<string, HTMLMediaElement>();
  private audioEls = new Map<string, HTMLMediaElement>();
  private attemptId = 0;

  async fetchToken(params: {
    roomName: string;
    identity: string;
    name: string;
    role: LiveKitRole;
  }): Promise<{ token: string; url: string }> {
    const res = await fetch("/api/livekit-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      url?: string;
      error?: string;
    };
    if (!res.ok || !data.token) {
      throw new Error(data.error || `Failed to get LiveKit token (HTTP ${res.status})`);
    }
    return {
      token: data.token,
      url: data.url || LIVEKIT_URL,
    };
  }

  private attachRemoteTrack(
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant,
    options: LiveKitJoinOptions
  ) {
    const key = `${participant.identity}_${publication.trackSid}`;

    if (track.kind === Track.Kind.Video && options.remoteVideoContainer) {
      const existing = this.remoteVideoEls.get(key);
      if (existing) {
        track.detach(existing);
        existing.remove();
      }
      const el = track.attach() as HTMLVideoElement;
      el.autoplay = true;
      el.playsInline = true;
      el.dataset.participant = participant.identity;
      el.className = "w-full h-full object-cover";
      options.remoteVideoContainer.appendChild(el);
      this.remoteVideoEls.set(key, el);
      options.onRemoteVideoCountChange?.(this.remoteVideoEls.size);
    }

    if (track.kind === Track.Kind.Audio && options.audioContainer) {
      const existing = this.audioEls.get(key);
      if (existing) {
        track.detach(existing);
        existing.remove();
      }
      const el = track.attach() as HTMLAudioElement;
      el.autoplay = true;
      options.audioContainer.appendChild(el);
      this.audioEls.set(key, el);
    }
  }

  private detachRemoteTrack(
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant,
    options: LiveKitJoinOptions
  ) {
    const key = `${participant.identity}_${publication.trackSid}`;
    const vEl = this.remoteVideoEls.get(key);
    if (vEl) {
      track.detach(vEl);
      vEl.remove();
      this.remoteVideoEls.delete(key);
      options.onRemoteVideoCountChange?.(this.remoteVideoEls.size);
    }
    const aEl = this.audioEls.get(key);
    if (aEl) {
      track.detach(aEl);
      aEl.remove();
      this.audioEls.delete(key);
    }
  }

  async joinRoom(options: LiveKitJoinOptions): Promise<LiveKitJoinResult> {
    const currentAttempt = ++this.attemptId;
    await this.cleanupInternal();

    if (currentAttempt !== this.attemptId) {
      throw new Error("Session superseded.");
    }

    // Request signed JWT from our server-only endpoint
    const { token, url } = await this.fetchToken({
      roomName: options.roomName,
      identity: options.identity,
      name: options.name,
      role: options.role,
    });

    if (currentAttempt !== this.attemptId) {
      throw new Error("Session cancelled.");
    }

    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
    });
    this.room = room;

    const notifyParticipants = () => {
      options.onParticipantCountChange?.(room.remoteParticipants.size + 1);
      if (options.onRemotePeersChange) {
        const peers: LiveKitRemotePeer[] = [];
        room.remoteParticipants.forEach((p) => {
          const camPub = p.getTrackPublication(Track.Source.Camera);
          const micPub = p.getTrackPublication(Track.Source.Microphone);
          peers.push({
            identity: p.identity,
            name: p.name || p.identity,
            isMuted: micPub ? micPub.isMuted : true,
            hasVideo: Boolean(camPub?.isSubscribed && camPub.track && !camPub.isMuted),
            videoTrack: (camPub?.isSubscribed && camPub.track ? camPub.track : null) as RemoteTrack | null,
          });
        });
        options.onRemotePeersChange(peers);
      }
    };

    room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
      this.attachRemoteTrack(track, publication, participant, options);
      notifyParticipants();
    });

    room.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
      this.detachRemoteTrack(track, publication, participant, options);
      notifyParticipants();
    });

    room.on(RoomEvent.TrackMuted, notifyParticipants);
    room.on(RoomEvent.TrackUnmuted, notifyParticipants);

    room.on(RoomEvent.ParticipantConnected, notifyParticipants);
    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      for (const [k, el] of this.remoteVideoEls.entries()) {
        if (k.startsWith(`${participant.identity}_`)) {
          el.remove();
          this.remoteVideoEls.delete(k);
        }
      }
      for (const [k, el] of this.audioEls.entries()) {
        if (k.startsWith(`${participant.identity}_`)) {
          el.remove();
          this.audioEls.delete(k);
        }
      }
      options.onRemoteVideoCountChange?.(this.remoteVideoEls.size);
      notifyParticipants();
    });

    room.on(RoomEvent.Disconnected, () => {
      if (currentAttempt === this.attemptId) {
        options.onDisconnected?.("Disconnected from LiveKit room");
      }
    });

    try {
      await room.connect(url, token);
    } catch (connectErr) {
      await this.cleanupInternal();
      throw new Error(formatLiveKitError(connectErr));
    }

    if (currentAttempt !== this.attemptId) {
      await this.cleanupInternal();
      throw new Error("Session cancelled.");
    }

    // Attach already-published remote tracks if joining late
    room.remoteParticipants.forEach((participant) => {
      participant.trackPublications.forEach((pub) => {
        if (pub.isSubscribed && pub.track) {
          this.attachRemoteTrack(pub.track, pub, participant, options);
        }
      });
    });
    notifyParticipants();

    // Publish local mic / camera for host, pk, and guest roles
    let hasLocalAudio = false;
    let hasLocalVideo = false;
    const warnings: string[] = [];

    if (options.role === "host" || options.role === "pk" || options.role === "guest") {
      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        hasLocalAudio = true;
      } catch (micErr) {
        warnings.push(`Mic: ${formatLiveKitError(micErr)}`);
      }

      if (
        options.enableVideo &&
        (options.role === "host" || options.role === "pk" || options.role === "guest")
      ) {
        try {
          await room.localParticipant.setCameraEnabled(true);
          const camPub = room.localParticipant.getTrackPublication(Track.Source.Camera);
          const vTrack = camPub?.videoTrack as LocalVideoTrack | undefined;
          if (vTrack && options.localVideoEl) {
            this.localVideoTrack = vTrack;
            vTrack.attach(options.localVideoEl);
          }
          hasLocalVideo = true;
        } catch (camErr) {
          warnings.push(`Camera: ${formatLiveKitError(camErr)}`);
        }
      }
    }

    const warningText = warnings.length > 0 ? warnings.join(" | ") : undefined;
    if (warningText) {
      options.onMediaWarning?.(warningText);
    }

    return {
      connected: true,
      roomName: options.roomName,
      url,
      role: options.role,
      hasLocalVideo,
      hasLocalAudio,
      participantCount: room.remoteParticipants.size + 1,
      mediaWarning: warningText,
      message: "Live started",
    };
  }

  async setMicMuted(muted: boolean) {
    if (!this.room) return;
    await this.room.localParticipant.setMicrophoneEnabled(!muted).catch(() => {});
  }

  async setCameraOff(off: boolean) {
    if (!this.room) return;
    await this.room.localParticipant.setCameraEnabled(!off).catch(() => {});
  }

  private async cleanupInternal() {
    if (this.localVideoTrack) {
      this.localVideoTrack.detach();
      this.localVideoTrack = null;
    }
    if (this.localAudioTrack) {
      this.localAudioTrack.detach();
      this.localAudioTrack = null;
    }
    this.remoteVideoEls.forEach((el) => el.remove());
    this.remoteVideoEls.clear();
    this.audioEls.forEach((el) => el.remove());
    this.audioEls.clear();

    if (this.room) {
      const prev = this.room;
      this.room = null;
      prev.removeAllListeners();
      await prev.disconnect().catch(() => {});
    }
  }

  async leaveRoom() {
    this.attemptId++;
    await this.cleanupInternal();
  }
}

export const livekitManager = new LiveKitManager();
