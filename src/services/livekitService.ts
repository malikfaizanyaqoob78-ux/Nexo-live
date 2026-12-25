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
  type LocalVideoTrack,
  type RemoteParticipant,
  type RemoteTrack,
  type RemoteTrackPublication,
} from "livekit-client";
import { LIVEKIT_URL, TOKEN_SERVER_URL } from "../config";

export type LiveKitRole = "host" | "viewer" | "guest" | "pk";

export interface LiveKitRemotePeer {
  identity: string;
  name: string;
  isMuted: boolean;
  hasVideo: boolean;
  videoTrack: RemoteTrack | null;
}

export interface RoomSignalEvent {
  type:
    | "request"
    | "cancel_request"
    | "accept"
    | "reject"
    | "leave_seat"
    | "remove_guest"
    | "mute_state"
    | "cam_state"
    | "state_sync_request"
    | "state_sync";
  userId?: string;
  userName?: string;
  requestId?: string;
  seatNumber?: number;
  preferredSeat?: number;
  isVip?: boolean;
  wantsVideo?: boolean;
  isMuted?: boolean;
  camOff?: boolean;
  avatarUrl?: string;
  payload?: unknown;
  ts?: number;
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
  onSignalEvent?: (event: RoomSignalEvent, senderIdentity?: string) => void;
  onReconnecting?: () => void;
  onReconnected?: () => void;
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
    return "Microphone or camera permission was denied by the browser.";
  }
  if (lower.includes("notfounderror")) {
    return "No microphone or camera device was found.";
  }
  if (lower.includes("credentials are missing")) {
    return raw;
  }
  return raw;
}

class LiveKitManager {
  private room: Room | null = null;
  private activeRoomName: string | null = null;
  private activeIdentity: string | null = null;
  private activeRole: LiveKitRole | null = null;
  private localVideoTrack: LocalVideoTrack | null = null;
  private remoteVideoEls = new Map<string, HTMLMediaElement>();
  private audioEls = new Map<string, HTMLAudioElement>();
  private remoteVideoContainer: HTMLElement | null = null;
  private audioContainer: HTMLElement | null = null;
  private attemptId = 0;
  private opQueue: Promise<void> = Promise.resolve();
  private micAttemptedForRoom: string | null = null;
  private micPermissionDenied = false;
  private signalHandler: ((event: RoomSignalEvent, senderIdentity?: string) => void) | null = null;
  private encoder = new TextEncoder();
  private decoder = new TextDecoder();

  private runSerialized<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.opQueue.then(fn, fn);
    this.opQueue = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  private async requestTokenFrom(
    endpoint: string,
    params: {
      roomName: string;
      identity: string;
      name: string;
      role: LiveKitRole;
    }
  ): Promise<{ token: string; url: string }> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error(`Non-JSON response from ${endpoint} (HTTP ${res.status})`);
    }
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

  async fetchToken(params: {
    roomName: string;
    identity: string;
    name: string;
    role: LiveKitRole;
  }): Promise<{ token: string; url: string }> {
    const railwayEndpoint = TOKEN_SERVER_URL ? `${TOKEN_SERVER_URL}/api/livekit-token` : "";
    const localEndpoint = "/api/livekit-token";
    const candidates = railwayEndpoint ? [railwayEndpoint, localEndpoint] : [localEndpoint];

    let lastError: unknown;
    for (const endpoint of candidates) {
      try {
        return await this.requestTokenFrom(endpoint, params);
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to get LiveKit token from server.");
  }

  private attachRemoteTrack(
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant,
    options: LiveKitJoinOptions
  ) {
    const key = `${participant.identity}_${publication.trackSid}`;

    if (track.kind === Track.Kind.Video) {
      const container = this.remoteVideoContainer || options.remoteVideoContainer;
      if (container) {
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
        container.appendChild(el);
        this.remoteVideoEls.set(key, el);
        options.onRemoteVideoCountChange?.(this.remoteVideoEls.size);
      }
    }

    if (track.kind === Track.Kind.Audio) {
      const container = this.audioContainer || options.audioContainer;
      if (container) {
        const existing = this.audioEls.get(key);
        if (existing) {
          track.detach(existing);
          existing.remove();
        }
        const el = track.attach() as HTMLAudioElement;
        el.autoplay = true;
        el.muted = false;
        el.volume = 1;
        el.setAttribute("playsinline", "true");
        container.appendChild(el);
        void el.play().catch(() => {});
        this.audioEls.set(key, el);
      }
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

  async unlockAudio() {
    if (this.room) {
      await this.room.startAudio().catch(() => {});
    }
    this.audioEls.forEach((el) => {
      el.muted = false;
      el.volume = 1;
      void el.play().catch(() => {});
    });
  }

  setSignalHandler(handler: ((event: RoomSignalEvent, senderIdentity?: string) => void) | null) {
    this.signalHandler = handler;
  }

  async publishSignal(event: RoomSignalEvent): Promise<void> {
    if (!this.room) return;
    try {
      const data = this.encoder.encode(
        JSON.stringify({
          channel: "nexo_room_signal",
          event: { ...event, ts: event.ts ?? Date.now() },
        })
      );
      await this.room.localParticipant.publishData(data, { reliable: true });
    } catch {
      // Ignore transient publish failures when room is disconnecting
    }
  }

  attachLocalVideo(el: HTMLVideoElement | null) {
    if (!this.room || !el) return;
    const camPub = this.room.localParticipant.getTrackPublication(Track.Source.Camera);
    const vTrack = (camPub?.videoTrack as LocalVideoTrack | undefined) || this.localVideoTrack;
    if (!vTrack || camPub?.isMuted) return;
    if (this.localVideoTrack && this.localVideoTrack !== vTrack) {
      this.localVideoTrack.detach();
    }
    this.localVideoTrack = vTrack;
    vTrack.attach(el);
  }

  setRemoteVideoContainer(el: HTMLElement | null) {
    this.remoteVideoContainer = el;
    if (!this.room || !el) return;
    // Clear stale elements before re-attaching into the new container
    this.remoteVideoEls.forEach((mediaEl) => mediaEl.remove());
    this.remoteVideoEls.clear();
    this.room.remoteParticipants.forEach((participant) => {
      participant.trackPublications.forEach((pub) => {
        if (pub.isSubscribed && pub.track && pub.track.kind === Track.Kind.Video) {
          const key = `${participant.identity}_${pub.trackSid}`;
          const videoEl = pub.track.attach() as HTMLVideoElement;
          videoEl.autoplay = true;
          videoEl.playsInline = true;
          videoEl.dataset.participant = participant.identity;
          videoEl.className = "w-full h-full object-cover";
          el.appendChild(videoEl);
          this.remoteVideoEls.set(key, videoEl);
        }
      });
    });
  }

  async joinRoom(options: LiveKitJoinOptions): Promise<LiveKitJoinResult> {
    const currentAttempt = ++this.attemptId;

    return this.runSerialized(async () => {
      if (currentAttempt !== this.attemptId) {
        throw new Error("Session superseded.");
      }

      this.remoteVideoContainer = options.remoteVideoContainer || null;
      this.audioContainer = options.audioContainer || null;
      if (options.onSignalEvent) {
        this.signalHandler = options.onSignalEvent;
      }

      // If already connected to the exact same room/identity/role, reuse the live WebSocket
      if (
        this.room &&
        this.activeRoomName === options.roomName &&
        this.activeIdentity === options.identity &&
        this.activeRole === options.role
      ) {
        await this.unlockAudio();
        if (options.localVideoEl) {
          this.attachLocalVideo(options.localVideoEl);
        }
        return {
          connected: true,
          roomName: options.roomName,
          url: LIVEKIT_URL,
          role: options.role,
          hasLocalVideo: Boolean(this.localVideoTrack && this.room.localParticipant.isCameraEnabled),
          hasLocalAudio: Boolean(this.room.localParticipant.isMicrophoneEnabled),
          participantCount: this.room.remoteParticipants.size + 1,
          message: "Live started",
        };
      }

      await this.cleanupInternal();

      if (currentAttempt !== this.attemptId) {
        throw new Error("Session cancelled.");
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

      // Use singlePeerConnection: false (/rtc v0 dual-PC path) to avoid /rtc/v1
      // offer-with-join WebSocket signal stream drops in iframes & across regions.
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
        singlePeerConnection: false,
        stopLocalTrackOnUnpublish: true,
        disconnectOnPageLeave: true,
      });
      this.room = room;
      this.activeRoomName = options.roomName;
      this.activeIdentity = options.identity;
      this.activeRole = options.role;

      const notifyParticipants = () => {
        if (currentAttempt !== this.attemptId) return;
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

      room.on(RoomEvent.TrackPublished, notifyParticipants);
      room.on(RoomEvent.TrackUnpublished, notifyParticipants);
      room.on(RoomEvent.TrackMuted, notifyParticipants);
      room.on(RoomEvent.TrackUnmuted, notifyParticipants);
      room.on(RoomEvent.ParticipantConnected, notifyParticipants);

      room.on(RoomEvent.DataReceived, (payload, participant) => {
        if (currentAttempt !== this.attemptId) return;
        try {
          const parsed = JSON.parse(this.decoder.decode(payload)) as {
            channel?: string;
            event?: RoomSignalEvent;
          };
          if (parsed?.channel === "nexo_room_signal" && parsed.event) {
            this.signalHandler?.(parsed.event, participant?.identity);
          }
        } catch {
          // Ignore malformed data packets
        }
      });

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

      room.on(RoomEvent.Reconnecting, () => {
        if (currentAttempt === this.attemptId) {
          options.onReconnecting?.();
        }
      });

      room.on(RoomEvent.Reconnected, () => {
        if (currentAttempt === this.attemptId) {
          void this.unlockAudio();
          options.onReconnected?.();
        }
      });

      room.on(RoomEvent.Disconnected, () => {
        if (currentAttempt === this.attemptId) {
          options.onDisconnected?.("Disconnected from LiveKit room");
        }
      });

      try {
        await room.connect(url, token, {
          autoSubscribe: true,
          maxRetries: 3,
          websocketTimeout: 20000,
          peerConnectionTimeout: 20000,
        });
      } catch (connectErr) {
        await this.cleanupInternal();
        throw new Error(formatLiveKitError(connectErr));
      }

      if (currentAttempt !== this.attemptId) {
        await this.cleanupInternal();
        throw new Error("Session cancelled.");
      }

      // Ensure browser audio playback is unlocked so voice always works
      await room.startAudio().catch(() => {});

      // Attach already-published remote tracks if joining late
      room.remoteParticipants.forEach((participant) => {
        participant.trackPublications.forEach((pub) => {
          if (pub.isSubscribed && pub.track) {
            this.attachRemoteTrack(pub.track, pub, participant, options);
          }
        });
      });
      notifyParticipants();

      // Publish local mic (requested only once per room session) / camera
      let hasLocalAudio = false;
      let hasLocalVideo = false;
      const warnings: string[] = [];

      if (options.role === "host" || options.role === "pk" || options.role === "guest") {
        const shouldRequestMic =
          this.micAttemptedForRoom !== options.roomName && !this.micPermissionDenied;
        if (shouldRequestMic) {
          this.micAttemptedForRoom = options.roomName;
          try {
            await room.localParticipant.setMicrophoneEnabled(true);
            hasLocalAudio = true;
            this.micPermissionDenied = false;
          } catch (micErr) {
            const msg = formatLiveKitError(micErr);
            if (msg.toLowerCase().includes("denied")) {
              this.micPermissionDenied = true;
            }
            warnings.push(msg);
          }
        } else if (room.localParticipant.isMicrophoneEnabled) {
          hasLocalAudio = true;
        }

        if (options.enableVideo) {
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
            warnings.push(formatLiveKitError(camErr));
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
    });
  }

  async setMicMuted(muted: boolean) {
    if (!this.room) return;
    await this.unlockAudio();
    if (!muted) {
      this.micPermissionDenied = false;
    }
    await this.room.localParticipant.setMicrophoneEnabled(!muted).catch(() => {});
  }

  async setCameraOff(off: boolean, localVideoEl?: HTMLVideoElement | null): Promise<boolean> {
    if (!this.room) return false;
    try {
      await this.room.localParticipant.setCameraEnabled(!off);
      if (off) {
        if (this.localVideoTrack) {
          this.localVideoTrack.detach();
          this.localVideoTrack = null;
        }
        return false;
      }
      const camPub = this.room.localParticipant.getTrackPublication(Track.Source.Camera);
      const vTrack = camPub?.videoTrack as LocalVideoTrack | undefined;
      if (vTrack) {
        this.localVideoTrack = vTrack;
        if (localVideoEl) {
          vTrack.attach(localVideoEl);
        }
        return true;
      }
      return Boolean(this.room.localParticipant.isCameraEnabled);
    } catch {
      return false;
    }
  }

  private async cleanupInternal() {
    if (this.localVideoTrack) {
      this.localVideoTrack.detach();
      this.localVideoTrack = null;
    }
    this.remoteVideoEls.forEach((el) => el.remove());
    this.remoteVideoEls.clear();
    this.audioEls.forEach((el) => el.remove());
    this.audioEls.clear();
    this.activeRoomName = null;
    this.activeIdentity = null;
    this.activeRole = null;

    if (this.room) {
      const prev = this.room;
      this.room = null;
      prev.removeAllListeners();
      await prev.disconnect(true).catch(() => {});
    }
  }

  async leaveRoom() {
    this.attemptId++;
    await this.runSerialized(async () => {
      this.micAttemptedForRoom = null;
      await this.cleanupInternal();
    });
  }
}

export const livekitManager = new LiveKitManager();
