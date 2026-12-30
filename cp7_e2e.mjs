import { chromium } from "@playwright/test";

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

const initScript = ({ state, delaySettingsMs }) => {
  if (!window.name) window.name = "cp7";
  const saved = localStorage.getItem("__cp7_state");
  if (saved) state = JSON.parse(saved);
  window.__cp7 = {
    state,
    invoked: [],
    emitted: [],
    lastSet: undefined,
    settingsGate: null,
  };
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
  const listeners = {};
  const model = {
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
  };
  const delay = (v) =>
    delaySettingsMs
      ? new Promise((resolve) => {
          window.__cp7.settingsGate = () => resolve(v);
        })
      : Promise.resolve(v);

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
    invoke(cmd, args = {}) {
      window.__cp7.invoked.push({ cmd, args });
      if (cmd === "get_app_settings")
        return delay(structuredClone(window.__cp7.state));
      if (cmd === "get_default_settings")
        return delay(structuredClone(window.__cp7.state));
      switch (cmd) {
        case "change_square_corners_setting": {
          window.__cp7.state.square_corners = args.enabled;
          window.__cp7.lastSet = args.enabled;
          localStorage.setItem("__cp7_state", JSON.stringify(window.__cp7.state));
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
          return Promise.resolve([model]);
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
        case "is_no_tray_flag_set":
        case "is_laptop":
        case "is_recording":
          return Promise.resolve(false);
        case "plugin:os|locale":
          return Promise.resolve("en-US");
        case "plugin:os|hostname":
          return Promise.resolve("test");
        default:
          if (String(cmd).startsWith("plugin:event|listen")) {
            const h = window.__cp7.cb?.[args.handler];
            if (h) (listeners[args.event] ||= []).push(h.cb);
            return Promise.resolve(1);
          }
          return Promise.resolve(null);
      }
    },
  };
  window.__cp7.emit = (event, payload) => {
    (listeners[event] || []).forEach((cb) => cb({ event, id: 0, payload }));
  };
  window.__cp7.listenerNames = () => Object.keys(listeners);
};

const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok: !!ok, detail });
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${name}${detail !== undefined ? `  :: ${typeof detail === "string" ? detail : JSON.stringify(detail)}` : ""}`,
  );
};

const browser = await chromium.launch({ headless: true });

// ---------- Scenario 1: toggle in Settings, live square corners ----------
{
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 },
  });
  const page = await context.newPage();
  const logs = [];
  page.on("console", (m) => {
    if (m.type() === "error") logs.push(`console.error: ${m.text()}`);
  });
  page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
  await page.addInitScript(initScript, {
    state: baseSettings,
    delaySettingsMs: 0,
  });
  await page.goto("http://localhost:1420/");
  await page.waitForTimeout(1500);

  const initial = await page.evaluate(() => {
    const radii = [...document.querySelectorAll("button, input, [role=button]")]
      .map((el) => parseFloat(getComputedStyle(el).borderRadius))
      .filter((n) => !Number.isNaN(n));
    return {
      square: document.documentElement.dataset.squareCorners,
      radius: getComputedStyle(document.documentElement)
        .getPropertyValue("--handy-radius")
        .trim(),
      maxRadius: Math.max(0, ...radii),
    };
  });
  check("S1 boot default: no square-corners attr", initial.square === undefined, initial);
  check("S1 boot default: --handy-radius 0.5rem", initial.radius === "0.5rem", initial.radius);
  check("S1 boot default: controls have rounded corners", initial.maxRadius > 0, initial.maxRadius);

  await page.getByText("Advanced", { exact: true }).first().click();
  await page.waitForTimeout(500);
  const toggleLabel = "Square Corners";
  const labelVisible = await page.getByText(toggleLabel, { exact: true }).isVisible();
  check("S1 Square Corners row in Advanced", labelVisible);

  const sqSwitch = page.locator('label:has(input[aria-label="Square Corners"])');
  check("S1 Square Corners switch found", (await sqSwitch.count()) === 1, await sqSwitch.count());
  check("S1 Square Corners switch starts off", !(await page.getByRole("checkbox", { name: "Square Corners" }).isChecked()));
  await sqSwitch.click();
  await page.waitForTimeout(500);

  const afterOn = await page.evaluate(() => {
    const btn = document.querySelector("button");
    const input = document.querySelector('input[type="text"], input:not([type="checkbox"])');
    const swTrack = document.querySelector('input[type="checkbox"] + div');
    const styles = (el) => (el ? getComputedStyle(el) : null);
    return {
      dataset: { ...document.documentElement.dataset },
      radiusToken: getComputedStyle(document.documentElement)
        .getPropertyValue("--handy-radius")
        .trim(),
      btnRadius: styles(btn)?.borderRadius,
      inputRadius: styles(input)?.borderRadius,
      switchTrackRadius: styles(swTrack)?.borderRadius,
      switchKnobRadius: swTrack ? getComputedStyle(swTrack, "::after").borderRadius : null,
      lastSet: window.__cp7.lastSet,
      ls: localStorage.getItem("handy.square_corners"),
    };
  });
  check("S1 toggle on sets data-square-corners=true", afterOn.dataset.squareCorners === "true", afterOn.dataset);
  check("S1 toggle on invokes change_square_corners_setting(true)", afterOn.lastSet === true, afterOn.lastSet);
  check("S1 toggle on writes localStorage handy.square_corners=true", afterOn.ls === "true", afterOn.ls);
  check("S1 --handy-radius zeroed", afterOn.radiusToken === "0", afterOn.radiusToken);
  check("S1 switch track radius 0", afterOn.switchTrackRadius === "0px", afterOn.switchTrackRadius);
  check("S1 switch knob radius 0", afterOn.switchKnobRadius === "0px", afterOn.switchKnobRadius);
  const radiiAfterOn = await page.evaluate(() =>
    [...document.querySelectorAll("button, input, [role=button]")]
      .map((el) => parseFloat(getComputedStyle(el).borderRadius))
      .filter((n) => n > 0),
  );
  check("S1 every control radius is 0px", radiiAfterOn.length === 0, radiiAfterOn);

  await page.evaluate(() => (window.__cp7.state.square_corners = true));
  await page.reload();
  await page.waitForTimeout(1200);
  const afterReload = await page.evaluate(() => ({
    dataset: { ...document.documentElement.dataset },
    ls: localStorage.getItem("handy.square_corners"),
  }));
  check("S1 reload restores square corners from AppSettings", afterReload.dataset.squareCorners === "true", afterReload);

  await page.getByText("Advanced", { exact: true }).first().click();
  await page.waitForTimeout(500);
  const sqSwitch2 = page.locator('label:has(input[aria-label="Square Corners"])');
  check("S1 toggle is on after reload", await page.getByRole("checkbox", { name: "Square Corners" }).isChecked());
  await sqSwitch2.click();
  await page.waitForTimeout(400);
  const afterOff = await page.evaluate(() => {
    const radii = [...document.querySelectorAll("button, input, [role=button]")]
      .map((el) => parseFloat(getComputedStyle(el).borderRadius))
      .filter((n) => !Number.isNaN(n));
    return {
      marker: document.documentElement.hasAttribute("data-square-corners"),
      lastSet: window.__cp7.lastSet,
      ls: localStorage.getItem("handy.square_corners"),
      maxRadius: Math.max(0, ...radii),
    };
  });
  check("S1 toggle off removes data-square-corners", afterOff.marker === false, afterOff);
  check("S1 toggle off invokes false", afterOff.lastSet === false, afterOff.lastSet);
  check("S1 toggle off restores rounded controls", afterOff.maxRadius > 0, afterOff.maxRadius);
  check("S1 no console/page errors", logs.length === 0, logs);
  await context.close();
}

// ---------- Scenario 2: no flash on boot (localStorage before IPC resolves) ----------
{
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 },
  });
  await context.addInitScript(() => {
    localStorage.setItem("handy.square_corners", "true");
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__cp7early = [];
    document.addEventListener("DOMContentLoaded", () => {
      window.__cp7early.push({
        at: "DOMContentLoaded",
        square: document.documentElement.dataset.squareCorners,
        radio: getComputedStyle(document.documentElement)
          .getPropertyValue("--handy-radius")
          .trim(),
      });
    });
    requestAnimationFrame(() => {
      window.__cp7early.push({
        at: "first rAF",
        square: document.documentElement.dataset.squareCorners,
        radio: getComputedStyle(document.documentElement)
          .getPropertyValue("--handy-radius")
          .trim(),
      });
    });
  });
  await page.addInitScript(initScript, {
    state: { ...baseSettings, square_corners: true },
    delaySettingsMs: 60000,
  });
  await page.goto("http://localhost:1420/");
  await page.waitForTimeout(800);
  const early = await page.evaluate(() => ({
    early: window.__cp7early,
    pending: typeof window.__cp7.settingsGate === "function",
  }));
  const frame = early.early.find((e) => e.at === "DOMContentLoaded") || early.early[0];
  check("S2 square corners applied before settings IPC resolves", frame?.square === "true", early.early);
  check("S2 --handy-radius already 0 at DOMContentLoaded", frame?.radio === "0", frame);
  check("S2 IPC still pending (first paint no IPC dependency)", early.pending, early.pending);
  await context.close();
}

// ---------- Scenario 3: overlay webview applies + listens live ----------
{
  const context = await browser.newContext({
    viewport: { width: 400, height: 200 },
  });
  const page = await context.newPage();
  const logs = [];
  page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
  await page.addInitScript(initScript, {
    state: { ...baseSettings, square_corners: true },
    delaySettingsMs: 0,
  });
  await page.goto("http://localhost:1420/src/overlay/index.html");
  await page.waitForTimeout(1200);
  const ov1 = await page.evaluate(() => ({
    dataset: { ...document.documentElement.dataset },
    radius: getComputedStyle(document.documentElement)
      .getPropertyValue("--handy-radius")
      .trim(),
    listeners: window.__cp7.listenerNames(),
  }));
  check("S3 overlay boot applies square corners from settings", ov1.dataset.squareCorners === "true", ov1);
  check("S3 overlay listens for square-corners-changed", ov1.listeners.includes("square-corners-changed"), ov1.listeners);

  const ovLive = await page.evaluate(() => {
    window.__cp7.emit("square-corners-changed", false);
    return {
      dataset: { ...document.documentElement.dataset },
      radius: getComputedStyle(document.documentElement)
        .getPropertyValue("--handy-radius")
        .trim(),
    };
  });
  check("S3 overlay live event restores rounded corners", ovLive.dataset.squareCorners === undefined && ovLive.radius === "0.5rem", ovLive);

  const ovLiveOn = await page.evaluate(() => {
    window.__cp7.emit("square-corners-changed", true);
    const card = document.querySelector(".sbase, .scard, .spotlight");
    return {
      dataset: { ...document.documentElement.dataset },
      radius: getComputedStyle(document.documentElement)
        .getPropertyValue("--handy-radius")
        .trim(),
      cardRadius: card ? getComputedStyle(card).borderRadius : null,
    };
  });
  check("S3 overlay live event turns corners square", ovLiveOn.dataset.squareCorners === "true" && ovLiveOn.radius === "0", ovLiveOn);
  check("S3 overlay no page errors", logs.length === 0, logs);
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) {
  console.log("FAILED:", failed.map((f) => f.name));
  process.exit(1);
}
