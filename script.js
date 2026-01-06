/***********************
  GLOBAL DATA STORE
************************/

let group = JSON.parse(localStorage.getItem("group")) || {
  name: "",
  members: [],
  expenses: []
};

/***********************
  GROUP & MEMBER LOGIC
************************/

function addMember() {
  const input = document.getElementById("memberName");
  const name = input.value.trim();

  if (name === "") return;

  group.members.push(name);
  localStorage.setItem("group", JSON.stringify(group));

  renderMembers();
  input.value = "";
}

function renderMembers() {
  const list = document.getElementById("memberList");
  if (!list) return;

  list.innerHTML = "";

  group.members.forEach(member => {
    const li = document.createElement("li");
    li.textContent = member;
    list.appendChild(li);
  });
}

function saveGroupName() {
  const input = document.getElementById("groupName");
  if (!input) return;

  group.name = input.value.trim();
  localStorage.setItem("group", JSON.stringify(group));
}

/***********************
  EXPENSE LOGIC
************************/

function populatePaidBy() {
  const select = document.getElementById("paidBy");
  if (!select) return;

  select.innerHTML = "";

  group.members.forEach(member => {
    const option = document.createElement("option");
    option.value = member;
    option.textContent = member;
    select.appendChild(option);
  });
}

function addExpense() {
  const amountInput = document.getElementById("amount");
  const paidBySelect = document.getElementById("paidBy");

  const amount = parseFloat(amountInput.value);
  const paidBy = paidBySelect.value;

  if (isNaN(amount) || amount <= 0 || !paidBy) return;

  const expense = {
    amount: amount,
    paidBy: paidBy,
    splitBetween: [...group.members]
  };

  group.expenses.push(expense);
  localStorage.setItem("group", JSON.stringify(group));

  amountInput.value = "";
  alert("Expense added successfully!");
}

/***********************
  BALANCE CALCULATION
************************/

function calculateBalances() {
  let balances = {};

  // Initialize balances
  group.members.forEach(member => {
    balances[member] = 0;
  });

  // Process each expense
  group.expenses.forEach(expense => {
    const share = expense.amount / expense.splitBetween.length;

    expense.splitBetween.forEach(member => {
      balances[member] -= share;
    });

    balances[expense.paidBy] += expense.amount;
  });

  return balances;
}

/***********************
  OWES STATEMENT LOGIC
************************/

function generateOwesStatements() {
  const balances = calculateBalances();

  let creditors = [];
  let debtors = [];

  // Separate creditors and debtors
  for (let person in balances) {
    if (balances[person] > 0) {
      creditors.push({
        name: person,
        amount: balances[person]
      });
    } else if (balances[person] < 0) {
      debtors.push({
        name: person,
        amount: -balances[person]
      });
    }
  }

  let statements = [];
  let i = 0;
  let j = 0;

  // Match debtors to creditors
  while (i < debtors.length && j < creditors.length) {
    let debtor = debtors[i];
    let creditor = creditors[j];

    let settled = Math.min(debtor.amount, creditor.amount);

    statements.push(
      `${debtor.name} owes ${creditor.name} ₹${settled.toFixed(2)}`
    );

    debtor.amount -= settled;
    creditor.amount -= settled;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }

  return statements;
}

/***********************
  SUMMARY DISPLAY
************************/

function showSummary() {
  const list = document.getElementById("balanceList");
  if (!list) return;

  list.innerHTML = "";

  const statements = generateOwesStatements();

  if (statements.length === 0) {
    const li = document.createElement("li");
    li.textContent = "All balances are settled 🎉";
    list.appendChild(li);
    return;
  }

  statements.forEach(text => {
    const li = document.createElement("li");
    li.textContent = text;
    list.appendChild(li);
  });
}
/***********************
  RESET DATA LOGIC
************************/
console.log("RESET CLICKED");

function resetData() {
  // Remove only our app data
  localStorage.removeItem("group");

  // Reset in-memory object
  group = {
    name: "",
    members: [],
    expenses: []
  };

  alert("All data cleared. Starting fresh!");
  window.location.href = "index.html";
}

