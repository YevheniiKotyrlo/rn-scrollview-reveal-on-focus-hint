package com.reproducerapp

import android.os.Build
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.util.ReactFindViewUtil

class RevealHintModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName(): String = NAME

  @ReactMethod
  fun preferNotToReveal(nativeId: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        promise.reject("E_API", "the reproducer takes Android 8.0 (API 26) or later, whose ScrollView reads View.getRevealOnFocusHint")
        return@runOnUiThread
      }
      val root = reactApplicationContext.currentActivity?.window?.decorView
      val view = root?.let { ReactFindViewUtil.findView(it, nativeId) }
      if (view == null) {
        promise.reject("E_NO_VIEW", "no view has the nativeID $nativeId")
        return@runOnUiThread
      }
      view.revealOnFocusHint = false
      promise.resolve(view.revealOnFocusHint)
    }
  }

  companion object {
    const val NAME = "RevealHint"
  }
}
