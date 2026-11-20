<script lang="ts">
  import { onMount } from "svelte";
  import Editor from "./Editor.svelte";
  import Console from "./Console.svelte";

  const OUTPUT_MIN = 15;
  const OUTPUT_MAX = 70;
  const SIDE_BY_SIDE_MQ = "(min-width: 1200px)";

  let {
    source = $bindable(""),
    outputOpen = true,
    status = "",
    stdout = "",
    compiler = "",
    runtime = "",
    onClose,
  }: {
    source: string;
    outputOpen?: boolean;
    status?: string;
    stdout?: string;
    compiler?: string;
    runtime?: string;
    onClose: () => void;
  } = $props();

  let outputSharePercent = $state(32);
  let sideBySide = $state(false);
  let workspaceEl: HTMLDivElement | undefined = $state();
  let resizing = $state(false);

  onMount(() => {
    const mq = window.matchMedia(SIDE_BY_SIDE_MQ);
    const sync = () => {
      sideBySide = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  });

  function clampOutputSharePercent(value: number) {
    return Math.min(OUTPUT_MAX, Math.max(OUTPUT_MIN, value));
  }

  function onResizePointerDown(event: PointerEvent) {
    if (!workspaceEl || event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget as HTMLElement;
    handle.setPointerCapture(event.pointerId);
    resizing = true;

    const startPos = sideBySide ? event.clientX : event.clientY;
    const startPct = outputSharePercent;
    const total = sideBySide
      ? workspaceEl.getBoundingClientRect().width
      : workspaceEl.getBoundingClientRect().height;

    function onMove(ev: PointerEvent) {
      if (total <= 0) return;
      const pos = sideBySide ? ev.clientX : ev.clientY;
      // Dragging the divider toward the editor grows output.
      outputSharePercent = clampOutputSharePercent(
        startPct + ((startPos - pos) / total) * 100,
      );
    }

    function onUp(ev: PointerEvent) {
      handle.releasePointerCapture(ev.pointerId);
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
      resizing = false;
    }

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
  }
</script>

<div
  class="workspace"
  class:output-open={outputOpen}
  class:side-by-side={sideBySide && outputOpen}
  class:resizing
  bind:this={workspaceEl}
  style="--output-pct: {outputSharePercent}%"
>
  <section class="editor-pane" aria-label="Editor">
    <Editor bind:value={source} />
  </section>

  {#if outputOpen}
    <div
      class="resize-handle"
      role="separator"
      aria-orientation={sideBySide ? "vertical" : "horizontal"}
      aria-label="Resize output"
      aria-valuemin={OUTPUT_MIN}
      aria-valuemax={OUTPUT_MAX}
      aria-valuenow={Math.round(outputSharePercent)}
      onpointerdown={onResizePointerDown}
    ></div>
    <section class="output-pane" aria-label="Output">
      <Console
        {status}
        {stdout}
        {compiler}
        {runtime}
        {onClose}
      />
    </section>
  {/if}
</div>

<style>
  .workspace {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }

  .workspace.output-open {
    grid-template-rows: 1fr 6px minmax(6rem, var(--output-pct, 32%));
  }

  .workspace.output-open.side-by-side {
    grid-template-columns: 1fr 6px minmax(14rem, var(--output-pct, 32%));
    grid-template-rows: 1fr;
  }

  .workspace.resizing {
    user-select: none;
    cursor: inherit;
  }

  .editor-pane {
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }

  .resize-handle {
    touch-action: none;
    background: #d4d4d8;
    transition: background 0.12s ease;
  }

  .workspace.output-open:not(.side-by-side) .resize-handle {
    cursor: row-resize;
  }

  .workspace.output-open.side-by-side .resize-handle {
    cursor: col-resize;
  }

  .resize-handle:hover,
  .workspace.resizing .resize-handle {
    background: #a1a1aa;
  }

  .output-pane {
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }
</style>
