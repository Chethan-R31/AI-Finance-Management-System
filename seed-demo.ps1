# PowerShell script to seed sample transaction data
$apiUrl = "http://localhost:5000"

Write-Host "🔐 Logging in as demo user..." -ForegroundColor Cyan

# Step 1: Login to get session cookie
$loginBody = @{
    username = "demo"
    password = "demo123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest `
        -Uri "$apiUrl/api/auth/login" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $loginBody `
        -SessionVariable session `
        -UseBasicParsing -ErrorAction Stop
    
    if ($loginResponse.StatusCode -eq 200) {
        Write-Host "✅ Login successful!" -ForegroundColor Green
    } else {
        Write-Host "❌ Login failed with status $($loginResponse.StatusCode)" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Login error: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Add sample transactions
Write-Host ""
Write-Host "🔄 Adding 10 sample transactions..." -ForegroundColor Cyan

$now = Get-Date
$transactions = @(
    @{description = "Whole Foods Market"; amount = 125.50; category = "Food and Dining"; type = "expense"; notes = "Weekly groceries"; daysAgo = 45},
    @{description = "Salary Deposit"; amount = 4500.00; category = "Income"; type = "income"; notes = "Monthly salary"; daysAgo = 40},
    @{description = "Amazon Purchase"; amount = 89.99; category = "Shopping"; type = "expense"; notes = "Electronics"; daysAgo = 35},
    @{description = "Uber Trip"; amount = 25.00; category = "Transportation"; type = "expense"; notes = "Commute"; daysAgo = 30},
    @{description = "Netflix Subscription"; amount = 15.99; category = "Entertainment"; type = "expense"; notes = "Monthly"; daysAgo = 25},
    @{description = "Electric Bill"; amount = 145.00; category = "Bills and Utilities"; type = "expense"; notes = "Utility"; daysAgo = 20},
    @{description = "Starbucks Coffee"; amount = 6.50; category = "Food and Dining"; type = "expense"; notes = "Coffee"; daysAgo = 15},
    @{description = "Target Shopping"; amount = 67.45; category = "Shopping"; type = "expense"; notes = "Household"; daysAgo = 10},
    @{description = "Pharmacy"; amount = 34.99; category = "Healthcare"; type = "expense"; notes = "Prescription"; daysAgo = 5},
    @{description = "Gas Station"; amount = 45.00; category = "Transportation"; type = "expense"; notes = "Fuel"; daysAgo = 0}
)

$successCount = 0
foreach ($tx in $transactions) {
    $txDate = $now.AddDays(-$tx.daysAgo).ToIso8601String()
    $body = @{
        date = $txDate
        description = $tx.description
        amount = $tx.amount
        category = $tx.category
        type = $tx.type
        notes = $tx.notes
    } | ConvertTo-Json
    
    try {
        $response = Invoke-WebRequest `
            -Uri "$apiUrl/api/transactions" `
            -Method POST `
            -Headers @{"Content-Type" = "application/json"} `
            -Body $body `
            -WebSession $session `
            -UseBasicParsing -ErrorAction Stop
        
        Write-Host "✅ Added: $($tx.description)" -ForegroundColor Green
        $successCount++
    } catch {
        Write-Host "❌ Failed: $($tx.description) - $_" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📊 Summary: Successfully added $successCount / $($transactions.Count) transactions!" -ForegroundColor Green
Write-Host "🌐 View dashboard: http://localhost:5173/dashboard" -ForegroundColor Cyan
