# Script de test pour l'API TMS

Write-Host "🧪 Test de l'API TMS..." -ForegroundColor Cyan

# Test 1: Hello API
Write-Host "`n📡 Test 1: Hello API" -ForegroundColor Yellow
try {
    $helloResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/hello" -Method GET
    Write-Host "✅ Hello API OK: $($helloResponse.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Hello API FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Login API
Write-Host "`n🔐 Test 2: Login API" -ForegroundColor Yellow
try {
    $loginBody = @{
        email = "admin@tms.com"
        password = "password"
    } | ConvertTo-Json

    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/login" -Method POST -Body $loginBody -ContentType "application/json"
    
    if ($loginResponse.token) {
        Write-Host "✅ Login API OK: Token généré" -ForegroundColor Green
        Write-Host "🔑 Token: $($loginResponse.token.Substring(0, 20))..." -ForegroundColor Blue
        Write-Host "👤 Utilisateur: $($loginResponse.user.name)" -ForegroundColor Blue
        Write-Host "🎭 Rôle: $($loginResponse.user.role.name)" -ForegroundColor Blue
        
        $global:token = $loginResponse.token
        $global:user = $loginResponse.user
    } else {
        Write-Host "❌ Login API FAILED: Pas de token généré" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Login API FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Verify Token API
if ($global:token) {
    Write-Host "`n🔍 Test 3: Verify Token API" -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $($global:token)"
            "Accept" = "application/json"
        }
        
        $verifyResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/verify-token" -Method GET -Headers $headers
        
        if ($verifyResponse.valid) {
            Write-Host "✅ Verify Token API OK: Token valide" -ForegroundColor Green
            Write-Host "👤 Utilisateur vérifié: $($verifyResponse.user.name)" -ForegroundColor Blue
        } else {
            Write-Host "❌ Verify Token API FAILED: Token invalide" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ Verify Token API FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 4: Get User API
if ($global:token) {
    Write-Host "`n👤 Test 4: Get User API" -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $($global:token)"
            "Accept" = "application/json"
        }
        
        $userResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/user" -Method GET -Headers $headers
        
        Write-Host "✅ Get User API OK: $($userResponse.name)" -ForegroundColor Green
        Write-Host "📧 Email: $($userResponse.email)" -ForegroundColor Blue
        Write-Host "🎭 Rôle: $($userResponse.role.name)" -ForegroundColor Blue
    } catch {
        Write-Host "❌ Get User API FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 5: Logout API
if ($global:token) {
    Write-Host "`n🚪 Test 5: Logout API" -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $($global:token)"
            "Accept" = "application/json"
        }
        
        $logoutResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/logout" -Method POST -Headers $headers
        
        Write-Host "✅ Logout API OK: $($logoutResponse.message)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Logout API FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 Test de l'API terminé !" -ForegroundColor Cyan
