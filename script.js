const API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const convertBtn = document.getElementById('convert-btn');
const resultContainer = document.getElementById('result-container');
const displayAmount = document.getElementById('display-amount');
const displayFrom = document.getElementById('display-from');
const exchangeRateEl = document.getElementById('exchange-rate');
const singleRateEl = document.getElementById('single-rate');
const btnLoader = document.getElementById('btn-loader');
const btnText = convertBtn.querySelector('span');
let rates = {};
const commonCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CNY'];
async function init() {
    try {
        toggleLoading(true);
        const response = await fetch(API_URL);
        const data = await response.json();
        rates = data.rates;
        populateDropdowns(Object.keys(rates));
        fromSelect.value = 'USD';
        toSelect.value = 'EUR';
        calculate();
    } catch (error) {
        console.error('Error fetching rates:', error);
        exchangeRateEl.textContent = "Error fetching rates.";
        resultContainer.classList.remove('hidden', 'opacity-0');
    } finally {
        toggleLoading(false);
    }
}
function populateDropdowns(currencyKeys) {
    const sortedKeys = currencyKeys.sort((a, b) => {
        const aCommon = commonCurrencies.includes(a);
        const bCommon = commonCurrencies.includes(b);
        if (aCommon && !bCommon) return -1;
        if (!aCommon && bCommon) return 1;
        return a.localeCompare(b);
    });
    const createOption = (currency) => {
        const option = document.createElement('option');
        option.value = currency;
        option.textContent = currency;
        return option;
    };
    sortedKeys.forEach(currency => {
        fromSelect.appendChild(createOption(currency));
        toSelect.appendChild(createOption(currency));
    });
}
async function calculate() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;
    if (amount === '' || amount < 0) {
        exchangeRateEl.textContent = "Please enter a valid amount";
        resultContainer.classList.remove('hidden', 'opacity-0');
        return;
    }
    toggleLoading(true);
    setTimeout(() => {
        const fromRate = rates[from];
        const toRate = rates[to];
        const convertedAmount = (amount / fromRate) * toRate;
        const singleUnitRate = (1 / fromRate) * toRate;
        displayAmount.textContent = new Intl.NumberFormat().format(amount);
        displayFrom.textContent = from;
        exchangeRateEl.textContent = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: to
        }).format(convertedAmount);
        singleRateEl.textContent = `1 ${from} = ${singleUnitRate.toFixed(4)} ${to}`;
        resultContainer.classList.remove('hidden');
        setTimeout(() => {
            resultContainer.classList.remove('opacity-0');
        }, 10);
        toggleLoading(false);
    }, 300);
}
function swapCurrencies() {
    const temp = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = temp;
    calculate();
    swapBtn.classList.add('rotate-180');
    setTimeout(() => swapBtn.classList.remove('rotate-180'), 300);
}
function toggleLoading(isLoading) {
    if (isLoading) {
        btnLoader.style.display = 'block';
        btnText.textContent = 'Converting...';
        convertBtn.disabled = true;
        convertBtn.classList.add('opacity-75', 'cursor-not-allowed');
    } else {
        btnLoader.style.display = 'none';
        btnText.textContent = 'Convert';
        convertBtn.disabled = false;
        convertBtn.classList.remove('opacity-75', 'cursor-not-allowed');
    }
}
convertBtn.addEventListener('click', calculate);
swapBtn.addEventListener('click', swapCurrencies);
amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculate();
});
init();
