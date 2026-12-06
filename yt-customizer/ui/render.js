/* Generic control rendering from YTXSettings.SCHEMA. DOM is built with
 * createElement/textContent only (no innerHTML). */
(function () {
  'use strict';

  function el(tag, props, children) {
    const n = document.createElement(tag);
    if (props) Object.assign(n, props);
    for (const c of children || []) n.append(c);
    return n;
  }

  function textBlock(field) {
    return el('span', { className: 'text' }, [
      el('span', { className: 'label', textContent: field.label }),
      el('br'),
      el('span', { className: 'hint', textContent: field.hint })
    ]);
  }

  // onChange(key, value) is called with an already schema-valid value.
  function renderField(field, value, onChange) {
    if (field.type === 'boolean') {
      const input = el('input', { type: 'checkbox', checked: !!value });
      input.setAttribute('role', 'switch');
      input.addEventListener('change', () => onChange(field.key, input.checked));
      return el('label', { className: 'row' }, [textBlock(field), input]);
    }
    if (field.type === 'enum') {
      const select = el('select');
      for (const o of field.options) {
        select.append(el('option', { value: String(o.value), textContent: o.label, selected: o.value === value }));
      }
      select.addEventListener('change', () => {
        const o = field.options.find((x) => String(x.value) === select.value);
        if (o) onChange(field.key, o.value);
      });
      return el('label', { className: 'row' }, [textBlock(field), select]);
    }
    if (field.type === 'color') {
      const input = el('input', { type: 'color', value: value || '#ff0000' });
      const reset = el('button', { type: 'button', textContent: 'Default' });
      input.addEventListener('change', () => onChange(field.key, input.value));
      reset.addEventListener('click', (e) => { e.preventDefault(); input.value = '#ff0000'; onChange(field.key, ''); });
      return el('label', { className: 'row' }, [textBlock(field), input, reset]);
    }
    return null; // 'image' is handled by the options page
  }

  globalThis.YTXUI = { el, renderField };
})();
