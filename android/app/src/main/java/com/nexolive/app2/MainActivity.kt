package com.nexolive.app2

import android.content.Context
import android.media.AudioManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    private var connectivityManager: ConnectivityManager? = null
    private var networkCallback: ConnectivityManager.NetworkCallback? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Route hardware volume keys to media playback for live voice/video and gift sounds
        volumeControlStream = AudioManager.STREAM_MUSIC

        bridge?.webView?.let { webView ->
            configureWebView(webView)
        }

        registerNetworkObserver()
    }

    private fun configureWebView(webView: WebView) {
        val settings: WebSettings = webView.settings
        // Allow gift animation videos and LiveKit voice/video audio to play with sound
        settings.mediaPlaybackRequiresUserGesture = false
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.setSupportMultipleWindows(true)
    }

    private fun notifyWebNetworkState(isOnline: Boolean) {
        val webView = bridge?.webView ?: return
        webView.post {
            val js = "window.dispatchEvent(new CustomEvent('nexo:network', { detail: { online: $isOnline } }));"
            webView.evaluateJavascript(js, null)
        }
    }

    private fun isCurrentlyOnline(): Boolean {
        val cm = connectivityManager ?: return true
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun registerNetworkObserver() {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return
        connectivityManager = cm

        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                notifyWebNetworkState(true)
            }

            override fun onLost(network: Network) {
                notifyWebNetworkState(isCurrentlyOnline())
            }
        }
        networkCallback = callback

        try {
            val request = NetworkRequest.Builder()
                .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                .build()
            cm.registerNetworkCallback(request, callback)
        } catch (_: Exception) {
            // Safe fallback if system denies callback registration
        }
    }

    override fun onResume() {
        super.onResume()
        notifyWebNetworkState(isCurrentlyOnline())
    }

    override fun onDestroy() {
        try {
            networkCallback?.let { connectivityManager?.unregisterNetworkCallback(it) }
        } catch (_: Exception) {
            // Ignore already-unregistered callback
        }
        networkCallback = null
        connectivityManager = null
        super.onDestroy()
    }
}
