import { chromium } from "@playwright/test";
import fs from "node:fs";

// Browser-only CP7 harness: the app is a Tauri webview, so a plain browser has
// no __TAURI_INTERNALS__. We inject a minimal in-memory stand-in for the IPC
// commands the app calls on boot and for the square-corners toggle.
const settingsFile =
  process.env.CP7_SETTINGS_FILE || "/tmp/cp7-settings.json";

const baseSettings = {
  settings_schema_version: 1,
  bindings: {},
  shortcut_activation: "tap",
  hold_threshold_ms: 400,
  audio_feedback: false,
  audio_feedback_volume: 0.5,
  sound_theme: "default",
  start_hidden: false,
  autostart_enabled: false,
  update_checks_enabled: false,
  show_whats_new_on_update: false,
  whats_new_last_seen_version: "0.10.3",
  selected_model: "test-model",
  onboarding_completed: true,
  always_on_microphone: false,
  selected_microphone: "Default",
  selected_channel: null,
  clamshell_microphone: "Default",
  selected_output_device: "Default",
  translate_to_english: false,
  selected_language: "auto",
  spoken_languages: ["en"],
  overlay_position: "bottom",
  overlay_style: "live",
  debug_mode: false,
  log_level: "INFO",
  custom_words: [],
  model_unload_timeout: "never",
  word_correction_threshold: 0.4,
  history_limit: 100,
  recording_retention_period: "never",
  paste_method: "ctrl_v",
  clipboard_handling: "none",
  auto_submit: false,
  auto_submit_key: "enter",
  post_process_enabled: false,
  post_process_provider_id: "",
  post_process_providers: [],
  post_process_api_keys: {},
  post_process_models: {},
  post_process_prompts: [],
  post_process_selected_prompt_id: null,
  mute_while_recording: false,
  append_trailing_space: false,
  app_language: "en",
  theme: "system",
  experimental_enabled: false,
  lazy_stream_close: false,
  airpods_mode: false,
  keyboard_implementation: "handy_keys",
  show_tray_icon: true,
  paste_delay_ms: 50,
  paste_delay_after_ms: 500,
  reliable_paste: false,
  typing_tool: "default",
  external_script_path: null,
  filler_word_removal_enabled: false,
  custom_filler_words: null,
  chinese_script: "as_transcribed",
  transcribe_accelerator: "auto",
  transcribe_gpu_device: null,
  extra_recording_buffer_ms: 0,
  vad_enabled: false,
  vad_backend: "silero",
  long_form_chunking: false,
  language_detection: "auto",
  language_detection_window_secs: 10,
  square_corners: false,
};

const initial = fs.existsSync(settingsFile)
  ? JSON.parse(fs.readFileSync(settingsFile, "utf8"))
  : baseSettings;

const initScript = (state) => {
  const store = state;
  const listeners = {};
  window.__cp7 = { state: store, invoked: [] };
  window.__TAURI_OS_PLUGIN_INTERNALS__ = {
    eol: "\n",
    platform: "linux",
    version: "6.0",
    family: "unix",
    os_type: "linux",
    arch: "x86_64",
    exe_extension: "",
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: {
      currentWebview: { label: "main", windowLabel: "main" },
      currentWindow: { label: "main" },
    },
    transformCallback(cb, once) {
      const id = Math.floor(Math.random() * 1e9);
      window.__cp7.cb = window.__cp7.cb || {};
      window.__cp7.cb[id] = { cb, once };
      return id;
    },
    unregisterCallback(id) {
      if (window.__cp7.cb) delete window.__cp7.cb[id];
    },
    invoke(cmd, args) {
      window.__cp7.invoked.push(cmd);
      switch (cmd) {
        case "get_app_settings":
        case "get_default_settings":
          return Promise.resolve(structuredClone(window.__cp7.state));
        case "change_square_corners_setting": {
          window.__cp7.state.square_corners = args.enabled;
          window.__cp7.lastSet = args.enabled;
          return Promise.resolve(null);
        }
        case "is_update_checks_locked":
          return Promise.resolve(false);
        case "check_custom_sounds":
          return Promise.resolve({ start: false, stop: false });
        case "get_available_microphones":
        case "get_available_output_devices":
          return Promise.resolve([
            { index: "default", name: "Default", is_default: true },
          ]);
        case "get_retired_models":
          return Promise.resolve([]);
        case "get_available_models":
          return Promise.resolve([
            {
              id: "test-model",
              name: "Test",
              description: "",
              filename: "test.bin",
              source: { Url: { url: "https://x", sha256: null } },
              size_mb: 1,
              is_downloaded: true,
              is_downloading: false,
              partial_size: 0,
              accuracy_score: 1,
              speed_score: 1,
              supports_translation: false,
              is_recommended: true,
              supported_languages: ["en"],
              supports_language_selection: false,
              is_custom: false,
              supports_streaming: false,
              supports_language_detection: false,
            },
          ]);
        case "get_current_model":
          return Promise.resolve("test-model");
        case "get_active_notices":
          return Promise.resolve([]);
        case "get_available_accelerators":
          return Promise.resolve({ transcribe: [], gpu_devices: [] });
        case "get_microphone_channels":
          return Promise.resolve([]);
        case "get_secure_input_status":
          return Promise.resolve({ enabled: false, app: null });
        case "get_language_status":
          return Promise.resolve({});
        case "get_transcription_model_status":
          return Promise.resolve([]);
        case "get_history_entries":
          return Promise.resolve([]);
        case "is_portable":
          return Promise.resolve(false);
        case "is_no_tray_flag_set":
          return Promise.resolve(false);
        case "is_laptop":
          return Promise.resolve(false);
        case "is_recording":
          return Promise.resolve(false);
        case "plugin:os|locale":
          return Promise.resolve("en-US");
        case "plugin:os|hostname":
          return Promise.resolve("test");
        default:
          if (String(cmd).startsWith("plugin:event|listen")) {
            const h = window.__cp7.cb?.[args.handler];
            if (h) {
              (listeners[args.event] ||= []).push(h.cb);
            }
            return Promise.resolve(1);
          }
          return Promise.resolve(null);
      }
    },
  };
  window.__cp7.emit = (event, payload) => {
    (listeners[event] || []).forEach((cb) => cb({ event, payload }));
  };
};

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1200, height: 900 },
});
const page = await context.newPage();
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push(`PAGEERROR: ${e.message}`));

await page.addInitScript(initScript, initial);
await page.goto("http://localhost:1420/");
await page.waitForTimeout(2500);

const report = {};
report.rootDataset = await page.evaluate(() => ({
  ...document.documentElement.dataset,
}));
report.bodyText = await page.evaluate(() => document.body.innerText.slice(0, 400));
report.invoked = await page.evaluate(() => [...new Set(window.__cp7.invoked)]);
console.log(JSON.stringify(report, null, 2));
console.log("LOGS\n" + logs.join("\n"));
await browser.close();
