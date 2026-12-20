import ClipboardJS from 'clipboard';
import { modifier } from 'ember-modifier';
import { guidFor } from '@ember/object/internals';

const CLIPBOARD_EVENTS = ['success', 'error'];
function capitalize(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

/**
 *
 * ```gjs live preview no-shadow
 * import { clipboard } from '@adopted-ember-addons/ember-cli-clipboard';
 *
 * const onSuccess = () => {
 *   alert('Text copied to clipboard successfully!');
 * };
 *
 * <template>
 *   <button
 *     class='application__copy-button'
 *     type='button'
 *     {{clipboard text='element modifier' onSuccess=onSuccess}}
 *   >
 *     Copy Text
 *   </button>
 * </template>
 * ```
 */

const clipboardModifier = modifier((element, params, hash) => {
  const {
    action = 'copy',
    container,
    /*
     * delegateClickEvent true - scope event listener to this element
     * delegateClickEvent false - scope event listener to document.body (ClipboardJS)
     */
    delegateClickEvent = true,
    target,
    text
  } = hash;
  element.setAttribute('data-clipboard-action', action);
  const hasText = typeof text === 'string' && text.trim() !== '';
  const hasTarget = typeof target === 'string' && target.trim() !== '';
  if (hasText) {
    element.setAttribute('data-clipboard-text', text);
  }
  if (hasTarget) {
    element.setAttribute('data-clipboard-target', target);
  }
  if (!element.dataset['clipboardId']?.trim()) {
    element.setAttribute('data-clipboard-id', guidFor(element));
  }
  const trigger = delegateClickEvent === false ? element : `[data-clipboard-id="${element.dataset['clipboardId']}"]`;
  const clipboard = new ClipboardJS(trigger, {
    text: typeof text === 'function' ? text : undefined,
    // @ts-expect-error: ClipboardJS types are not accurate
    container: typeof container === 'string' ? document.querySelector(container) : container,
    // @ts-expect-error: ClipboardJS types are not accurate
    target
  });
  CLIPBOARD_EVENTS.forEach(event => {
    clipboard.on(event, clipboardEvent => {
      if (!(element instanceof HTMLButtonElement) || !element.disabled) {
        // @ts-expect-error: ClipboardJS types are not accurate
        const action = hash[`on${capitalize(event)}`];
        if (action) {
          action(clipboardEvent);
        }
      }
    });
  });
  return () => {
    clipboard.destroy();

    // This also runs before an update, so a cleared value isn't copied again.
    if (hasText) {
      element.removeAttribute('data-clipboard-text');
    }
    if (hasTarget) {
      element.removeAttribute('data-clipboard-target');
    }
  };
});

export { clipboardModifier as default };
//# sourceMappingURL=clipboard.js.map
