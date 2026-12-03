// WORDCHAIN input: keyboard typing plus the on-screen letter keys.
// Letters append to the entry box, Enter submits, Backspace deletes, P pauses.
// Only A–Z reach the box; anything else is ignored, never submitted.
export function createInput({ input, onSubmit, onPause }) {
  function appendLetter(letter) {
    if (input.value.length >= 14) return;
    input.value = (input.value + letter).toUpperCase().slice(0, 14);
    input.focus();
  }

  function backspace() {
    input.value = input.value.slice(0, -1);
    input.focus();
  }

  function submit() {
    const word = input.value;
    input.value = '';
    input.focus();
    onSubmit(word);
  }

  function clear() {
    input.value = '';
    input.focus();
  }

  /** One on-screen key press: a letter, ⌫ or ⏎. */
  function pressKey(key) {
    if (key === '⌫') backspace();
    else if (key === '⏎') submit();
    else if (/^[A-Z]$/.test(key)) appendLetter(key);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key === 'P') {
      onPause();
      return;
    }
    if (document.activeElement !== input && /^[a-zA-Z]$/.test(event.key)) {
      input.focus();
      appendLetter(event.key);
      event.preventDefault();
      return;
    }
    if (document.activeElement !== input) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
  });

  return { appendLetter, backspace, submit, clear, pressKey };
}
