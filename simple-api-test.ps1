# Simple API Test Script

Write-Host "Testing API..." -ForegroundColor Cyan

# Test Hello API
Write-Host "Test 1: Hello API" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/hello" -Method GET
    Write-Host "Hello API OK: $($response.message)" -ForegroundColor Green
} catch {
    Write-Host "Hello API FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Login API
Write-Host "Test 2: Login API" -ForegroundColor Yellow
try {
    $loginBody = '{"email":"admin@tms.com","password":"password"}'
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if ($loginResponse.token) {
        Write-Host "Login API OK: Token generated" -ForegroundColor Green
        Write-Host "Token: $($loginResponse.token.Substring(0, 20))..." -ForegroundColor Blue
        Write-Host "User: $($loginResponse.user.name)" -ForegroundColor Blue
        Write-Host "Role: $($loginResponse.user.role.name)" -ForegroundColor Blue
    } else {
        Write-Host "Login API FAILED: No token generated" -ForegroundColor Red
    }
} catch {
    Write-Host "Login API FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "API test completed!" -ForegroundColor Cyan
