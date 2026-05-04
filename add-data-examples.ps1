# WealthPilot - Add Data via API Examples (PowerShell)
# Make sure the backend is running: npm run dev:backend

# Base URL
$baseUrl = "http://localhost:5000"

# Step 1: Login and get session cookie
Write-Host "=== Logging in as demo user ===" -ForegroundColor Green
$loginResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body '{"username":"demo","password":"demo123"}' `
    -SessionVariable session

Write-Host "Logged in successfully!" -ForegroundColor Green
Write-Host ""

# Step 2: Add a new transaction (expense)
Write-Host "=== Adding a new expense transaction ===" -ForegroundColor Cyan
$expenseData = @{
    date = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    description = "Coffee at Starbucks"
    amount = "5.50"
    category = "Food & Dining"
    type = "expense"
    notes = "Morning coffee"
} | ConvertTo-Json

$newExpense = Invoke-RestMethod -Uri "$baseUrl/api/transactions" `
    -Method POST `
    -ContentType "application/json" `
    -Body $expenseData `
    -WebSession $session

Write-Host "Created expense transaction: $($newExpense.description) - `$$($newExpense.amount)" -ForegroundColor Yellow
Write-Host ""

# Step 3: Add a new transaction (income)
Write-Host "=== Adding a new income transaction ===" -ForegroundColor Cyan
$incomeData = @{
    date = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    description = "Freelance Project Payment"
    amount = "1500.00"
    category = "Income"
    type = "income"
    notes = "Web design project completed"
} | ConvertTo-Json

$newIncome = Invoke-RestMethod -Uri "$baseUrl/api/transactions" `
    -Method POST `
    -ContentType "application/json" `
    -Body $incomeData `
    -WebSession $session

Write-Host "Created income transaction: $($newIncome.description) - `$$($newIncome.amount)" -ForegroundColor Green
Write-Host ""

# Step 4: Add a new goal
Write-Host "=== Adding a new goal ===" -ForegroundColor Cyan
$goalData = @{
    name = "New Car Down Payment"
    targetAmount = "15000"
    currentAmount = "3000"
    category = "Savings"
    deadline = (Get-Date).AddMonths(12).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
} | ConvertTo-Json

$newGoal = Invoke-RestMethod -Uri "$baseUrl/api/goals" `
    -Method POST `
    -ContentType "application/json" `
    -Body $goalData `
    -WebSession $session

Write-Host "Created goal: $($newGoal.name) - Target: `$$($newGoal.targetAmount)" -ForegroundColor Magenta
Write-Host ""

# Step 5: Get all transactions
Write-Host "=== Fetching all transactions ===" -ForegroundColor Cyan
$transactions = Invoke-RestMethod -Uri "$baseUrl/api/transactions?page=1&limit=100" `
    -Method GET `
    -WebSession $session

Write-Host "Total transactions: $($transactions.total)" -ForegroundColor Yellow
Write-Host ""

# Step 6: Get user summary
Write-Host "=== Fetching user summary ===" -ForegroundColor Cyan
$summary = Invoke-RestMethod -Uri "$baseUrl/api/user/summary" `
    -Method GET `
    -WebSession $session

Write-Host "Balance: `$$($summary.balance)" -ForegroundColor Green
Write-Host "Month Spend: `$$($summary.monthSpend)" -ForegroundColor Red
Write-Host "Month Income: `$$($summary.monthIncome)" -ForegroundColor Green
Write-Host "Savings Rate: $($summary.savingsRate)%" -ForegroundColor Cyan
Write-Host ""

Write-Host "=== All data added successfully! ===" -ForegroundColor Green
