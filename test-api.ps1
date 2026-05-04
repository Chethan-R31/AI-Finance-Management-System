# Simple test - Add data to WealthPilot
# Run this after: npm run dev:backend

Write-Host "`n=== Testing WealthPilot API ===" -ForegroundColor Cyan
Write-Host "Make sure backend is running on port 5000`n" -ForegroundColor Yellow

# Test 1: Login
Write-Host "1. Testing login..." -ForegroundColor Green
try {
    $loginBody = @{
        username = "demo"
        password = "demo123"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginBody `
        -SessionVariable webSession
    
    Write-Host "   ✓ Login successful!" -ForegroundColor Green
    $user = ($response.Content | ConvertFrom-Json).user
    Write-Host "   User: $($user.name) ($($user.username))" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Add expense transaction
Write-Host "`n2. Adding expense transaction..." -ForegroundColor Green
try {
    $expenseBody = @{
        date = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        description = "Test Expense - Coffee Shop"
        amount = "4.50"
        category = "Food and Dining"
        type = "expense"
        notes = "API test transaction"
    } | ConvertTo-Json

    $expense = Invoke-RestMethod -Uri "http://localhost:5000/api/transactions" `
        -Method POST `
        -ContentType "application/json" `
        -Body $expenseBody `
        -WebSession $webSession
    
    Write-Host "   ✓ Expense added: $($expense.description) - `$$($expense.amount)" -ForegroundColor Green
    Write-Host "   ID: $($expense.id)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Add income transaction
Write-Host "`n3. Adding income transaction..." -ForegroundColor Green
try {
    $incomeBody = @{
        date = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        description = "Test Income - Freelance Work"
        amount = "500.00"
        category = "Income"
        type = "income"
        notes = "API test income"
    } | ConvertTo-Json

    $income = Invoke-RestMethod -Uri "http://localhost:5000/api/transactions" `
        -Method POST `
        -ContentType "application/json" `
        -Body $incomeBody `
        -WebSession $webSession
    
    Write-Host "   ✓ Income added: $($income.description) - `$$($income.amount)" -ForegroundColor Green
    Write-Host "   ID: $($income.id)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Add goal
Write-Host "`n4. Adding goal..." -ForegroundColor Green
try {
    $goalBody = @{
        name = "Test Goal - New Laptop"
        targetAmount = "1500"
        currentAmount = "300"
        category = "Electronics"
        deadline = (Get-Date).AddMonths(6).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    } | ConvertTo-Json

    $goal = Invoke-RestMethod -Uri "http://localhost:5000/api/goals" `
        -Method POST `
        -ContentType "application/json" `
        -Body $goalBody `
        -WebSession $webSession
    
    Write-Host "   ✓ Goal added: $($goal.name)" -ForegroundColor Green
    Write-Host "   Target: `$$($goal.targetAmount) | Current: `$$($goal.currentAmount)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get transactions
Write-Host "`n5. Fetching transactions..." -ForegroundColor Green
try {
    $transactions = Invoke-RestMethod -Uri "http://localhost:5000/api/transactions?page=1&limit=5" `
        -Method GET `
        -WebSession $webSession
    
    Write-Host "   ✓ Total transactions: $($transactions.total)" -ForegroundColor Green
    Write-Host "   Latest 5:" -ForegroundColor Gray
    foreach ($t in $transactions.transactions | Select-Object -First 5) {
        $sign = if ($t.type -eq "income") { "+" } else { "-" }
        Write-Host "     $sign`$$($t.amount) - $($t.description)" -ForegroundColor $(if ($t.type -eq "income") { "Green" } else { "Yellow" })
    }
} catch {
    Write-Host "   ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Get summary
Write-Host "`n6. Fetching user summary..." -ForegroundColor Green
try {
    $summary = Invoke-RestMethod -Uri "http://localhost:5000/api/user/summary" `
        -Method GET `
        -WebSession $webSession
    
    Write-Host "   ✓ Summary:" -ForegroundColor Green
    Write-Host "     Balance: `$$($summary.balance)" -ForegroundColor $(if ($summary.balance -ge 0) { "Green" } else { "Red" })
    Write-Host "     Month Spend: `$$($summary.monthSpend)" -ForegroundColor Yellow
    Write-Host "     Month Income: `$$($summary.monthIncome)" -ForegroundColor Green
    Write-Host "     Savings Rate: $($summary.savingsRate)%" -ForegroundColor Cyan
} catch {
    Write-Host "   ✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test Complete! ===" -ForegroundColor Cyan
Write-Host "You can now add more data using the same pattern.`n" -ForegroundColor Gray
