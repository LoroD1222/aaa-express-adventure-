import type { ElementHandle, Page } from "@playwright/test";

export const controlSelector = "a,button,input,textarea,select,summary";

export async function inspectControlStates(page: Page, indexes: number[]) {
  const controls = await page.locator(controlSelector).elementHandles() as ElementHandle<HTMLElement>[];
  const guard = await page.evaluateHandle(() => {
    const controller = new AbortController();
    window.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    }, { capture: true, signal: controller.signal });
    return controller;
  });
  await page.keyboard.press("Tab");

  const focus = await Promise.all(indexes.map((index) =>
    controls[index].evaluate((element) => {
      const control = element as HTMLElement;
      if (control.matches(":disabled") || control.tabIndex < 0) return null;
      control.focus({ preventScroll: true });
      const visible = control.matches(":focus-visible") || Boolean(control.querySelector(":focus-visible"));
      control.blur();
      return visible;
    }),
  ));

  const results = [];
  for (const [position, index] of indexes.entries()) {
    const control = controls[index];
    try {
      await control.scrollIntoViewIfNeeded({ timeout: 1500 });
      const point = await control.evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        const minX = Math.max(left, 0), maxX = Math.min(right, innerWidth);
        const minY = Math.max(top, 0), maxY = Math.min(bottom, innerHeight);
        for (const fraction of [0.5, 0.25, 0.75]) {
          const x = minX + (maxX - minX) * fraction;
          const y = minY + (maxY - minY) * fraction;
          if (element.contains(document.elementFromPoint(x, y))) return { x, y };
        }
        return null;
      });
      const sample = (wait = false) => control.evaluate(async (element, afterTransition) => {
        if (afterTransition) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const style = getComputedStyle(element);
        const child = element.querySelector("img, svg, .circle");
        const ornament = child ? getComputedStyle(child) : undefined;
        return {
          hovered: element.matches(":hover"),
          pressed: element.matches(":active"),
          styles: [
            style.backgroundColor, style.color, style.borderColor, style.borderRadius,
            style.boxShadow, style.opacity, style.textDecorationLine, style.transform,
            style.cursor, style.outlineStyle, style.outlineColor,
            ornament?.transform, ornament?.backgroundColor, ornament?.color, ornament?.filter,
          ],
          dimensions: [element.offsetWidth, element.offsetHeight],
          transition: [style.transitionDuration, style.transitionTimingFunction],
        };
      }, wait);
      await page.mouse.move(0, 0);
      const resting = await sample(true);
      if (!point) {
        results.push({ index, resting, focusVisible: focus[position], pointerTarget: false });
        continue;
      }
      await page.mouse.move(point.x, point.y);
      const hover = await sample(true);
      await page.mouse.down();
      const pressed = await sample();
      await page.mouse.up();
      results.push({
        index, resting, hover, pressed, focusVisible: focus[position], pointerTarget: true,
        hoverFeedback: JSON.stringify(resting.styles) !== JSON.stringify(hover.styles),
        hoverResized: resting.dimensions.some((size, position) => size !== hover.dimensions[position]),
      });
    } catch (error) {
      results.push({ index, focusVisible: focus[position], pointerTarget: false, error: (error as Error).message });
    }
  }
  await guard.evaluate((controller) => controller.abort());
  await guard.dispose();
  return results;
}
