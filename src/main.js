import './style.css'

let currentInput = '0';
let previousInput = '';
let operation = undefined;
let shouldResetDisplay = false;

const currentDisplay = document.getElementById('current');
const historyDisplay = document.getElementById('history');

function updateDisplay() {
  // Format long numbers nicely and prevent overflow
  let formattedCurrent = currentInput;
  if (currentInput !== 'Error' && !currentInput.includes('e')) {
    const parts = currentInput.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    formattedCurrent = parts.join('.');
  }
  
  if (formattedCurrent.length > 12) {
    currentDisplay.style.fontSize = '2rem';
  } else {
    currentDisplay.style.fontSize = '3.5rem';
  }
  
  currentDisplay.innerText = formattedCurrent;
  
  if (operation != null) {
    historyDisplay.innerText = `${previousInput} ${operation}`;
  } else {
    historyDisplay.innerText = '';
  }

  // Animation effect
  currentDisplay.classList.remove('animate-pop');
  void currentDisplay.offsetWidth; // Trigger reflow
  currentDisplay.classList.add('animate-pop');
}

function clear() {
  currentInput = '0';
  previousInput = '';
  operation = undefined;
}

function deleteNumber() {
  if (shouldResetDisplay) return;
  if (currentInput === 'Error') {
    clear();
    return;
  }
  currentInput = currentInput.toString().slice(0, -1);
  if (currentInput === '' || currentInput === '-') {
    currentInput = '0';
  }
}

function appendNumber(number) {
  if (currentInput === 'Error') clear();
  if (shouldResetDisplay) {
    currentInput = '';
    shouldResetDisplay = false;
  }
  if (number === '.' && currentInput.includes('.')) return;
  if (currentInput === '0' && number !== '.') {
    currentInput = number;
  } else {
    // Limit to 15 chars to avoid weird JS math bugs with display
    if (currentInput.length < 15) {
      currentInput += number;
    }
  }
}

function chooseOperation(op) {
  if (currentInput === 'Error') clear();
  if (currentInput === '') return;
  
  // Special case for percentage
  if (op === '%') {
    currentInput = (parseFloat(currentInput) / 100).toString();
    updateDisplay();
    return;
  }
  
  if (previousInput !== '') {
    calculate();
  }
  operation = op;
  previousInput = currentInput;
  shouldResetDisplay = true;
}

function calculate() {
  let computation;
  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);
  
  if (isNaN(prev) || isNaN(current)) return;
  
  switch (operation) {
    case '+':
      computation = prev + current;
      break;
    case '-':
      computation = prev - current;
      break;
    case '*':
    case '×':
      computation = prev * current;
      break;
    case '/':
    case '÷':
      if (current === 0) {
        currentInput = "Error";
        operation = undefined;
        previousInput = '';
        return;
      }
      computation = prev / current;
      break;
    default:
      return;
  }
  
  // Handling float point issues
  computation = Math.round(computation * 10000000000) / 10000000000;
  
  currentInput = computation.toString();
  operation = undefined;
  previousInput = '';
  shouldResetDisplay = true;
}

// Event listeners
document.querySelectorAll('.key').forEach(button => {
  button.addEventListener('click', () => {
    // Vibrate support for mobile
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }

    if (button.classList.contains('number') || button.dataset.val === '.') {
      appendNumber(button.dataset.val);
      updateDisplay();
    } else if (button.classList.contains('action')) {
      if (button.dataset.action === 'clear') {
        clear();
      } else if (button.dataset.action === 'delete') {
        deleteNumber();
      }
      updateDisplay();
    } else if (button.classList.contains('operator')) {
      chooseOperation(button.dataset.val);
      updateDisplay();
    } else if (button.classList.contains('equals')) {
      calculate();
      updateDisplay();
    }
  });
});

// Keyboard support
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9' || e.key === '.') {
    appendNumber(e.key);
    updateDisplay();
  }
  if (e.key === '=' || e.key === 'Enter') {
    e.preventDefault();
    calculate();
    updateDisplay();
  }
  if (e.key === 'Backspace') {
    deleteNumber();
    updateDisplay();
  }
  if (e.key === 'Escape') {
    clear();
    updateDisplay();
  }
  if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === '%') {
    chooseOperation(e.key);
    updateDisplay();
  }
});
