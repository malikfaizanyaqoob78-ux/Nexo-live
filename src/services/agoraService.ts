/**
 * ============================================================================
 * AGORA RTC SERVICE (Live Video, Audio Voice Room & 1-on-1 Video Calls)
 * Configure AGORA_APP_ID & RAILWAY_SERVER_URL inside `/src/config.ts`.
 * When placeholders are still present, the service switches to interactive
 * preview mode (real local camera/mic when allowed, simulated remote stage).
 * ============================================================================
 */
import AgoraRTC, {
  type IAgoraRTCClient,
  type ICameraVideoTrack,
  type IMicrophoneAudioTrack,
} from "agora-rtc-sdk-ng";
import {
  AGORA_APP_ID,
  RAILWAY_SERVER_URL,
  isAgoraConfigured,
  isRailwayConfigured,
} from "../config";

export type AgoraSessionRole = "host" | "audience" | "call";

export interface AgoraJoinResult {
  connected: boolean;
  mode: "agora" | "preview";
  channel: string;
  uid: number;
  message: string;
}

class AgoraManager {
  private client: IAgoraRTCClient | null = null;
  private localAudioTrack: IMicrophoneAudioTrack | null = null;
  private localVideoTrack: ICameraVideoTrack | null = null;
  private previewStream: MediaStream | null = null;

  async fetchTokenFromRailway(
    channelName: string,
    uid: number,
    role: AgoraSessionRole
  ): Promise<string | null> {
    if (!isRailwayConfigured()) return null;
    const agoraRole = role === "audience" ? "subscriber" : "publisher";
    const url = `${RAILWAY_SERVER_URL.replace(/\/$/, "")}/rtc-token?channel=${encodeURIComponent(
      channelName
    )}&uid=${uid}&role=${agoraRole}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Railway token server responded with ${res.status}`);
    }
    const data = (await res.json()) as { token?: string };
    return data.token || null;
  }

  async joinChannel(options: {
    channel: string;
    role: AgoraSessionRole;
    enableVideo: boolean;
    videoContainer?: HTMLElement | null;
    videoElement?: HTMLVideoElement | null;
  }): Promise<AgoraJoinResult> {
    const uid = Math.floor(100000 + Math.random() * 899999);

    // If user hasn't pasted real Agora App ID yet, run clean preview mode
    if (!isAgoraConfigured()) {
      if (options.enableVideo && options.videoElement && navigator.mediaDevices?.getUserMedia) {
        try {
          this.previewStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: true,
          });
          options.videoElement.srcObject = this.previewStream;
          await options.videoElement.play().catch(() => {});
          return {
            connected: true,
            mode: "preview",
            channel: options.channel,
            uid,
            message: "Preview camera active. Add AGORA_APP_ID & RAILWAY_SERVER_URL for live broadcast.",
          };
        } catch {
          return {
            connected: true,
            mode: "preview",
            channel: options.channel,
            uid,
            message: "Studio preview active. Paste AGORA_APP_ID & RAILWAY_SERVER_URL to stream live.",
          };
        }
      }
      return {
        connected: true,
        mode: "preview",
        channel: options.channel,
        uid,
        message: "Interactive preview mode. Configure Agora & Railway for real-time RTC.",
      };
    }

    // Real Agora RTC flow
    const mode = options.role === "call" ? "rtc" : "live";
    this.client = AgoraRTC.createClient({ mode, codec: "vp8" });
    if (mode === "live") {
      await this.client.setClientRole(options.role === "audience" ? "audience" : "host");
    }

    const token = await this.fetchTokenFromRailway(options.channel, uid, options.role).catch(
      () => null
    );

    await this.client.join(AGORA_APP_ID, options.channel, token, uid);

    if (options.role !== "audience") {
      this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
      if (options.enableVideo) {
        this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
        if (options.videoContainer) {
          this.localVideoTrack.play(options.videoContainer);
        }
        await this.client.publish([this.localAudioTrack, this.localVideoTrack]);
      } else {
        await this.client.publish([this.localAudioTrack]);
      }
    }

    this.client.on("user-published", async (remoteUser, mediaType) => {
      await this.client?.subscribe(remoteUser, mediaType);
      if (mediaType === "video" && options.videoContainer) {
        remoteUser.videoTrack?.play(options.videoContainer);
      }
      if (mediaType === "audio") {
        remoteUser.audioTrack?.play();
      }
    });

    return {
      connected: true,
      mode: "agora",
      channel: options.channel,
      uid,
      message: `Connected live via Agora (${options.channel})`,
    };
  }

  async setMicMuted(muted: boolean) {
    if (this.localAudioTrack) {
      await this.localAudioTrack.setEnabled(!muted);
    }
    if (this.previewStream) {
      this.previewStream.getAudioTracks().forEach((t) => {
        t.enabled = !muted;
      });
    }
  }

  async setCameraOff(off: boolean) {
    if (this.localVideoTrack) {
      await this.localVideoTrack.setEnabled(!off);
    }
    if (this.previewStream) {
      this.previewStream.getVideoTracks().forEach((t) => {
        t.enabled = !off;
      });
    }
  }

  async leaveChannel() {
    this.localAudioTrack?.stop();
    this.localAudioTrack?.close();
    this.localAudioTrack = null;

    this.localVideoTrack?.stop();
    this.localVideoTrack?.close();
    this.localVideoTrack = null;

    if (this.previewStream) {
      this.previewStream.getTracks().forEach((t) => t.stop());
      this.previewStream = null;
    }

    if (this.client) {
      await this.client.leave().catch(() => {});
      this.client.removeAllListeners();
      this.client = null;
    }
  }
}

export const agoraManager = new AgoraManager();
