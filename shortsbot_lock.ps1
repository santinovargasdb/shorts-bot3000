# Fila de trabajos de ShortsBot: deja correr UN solo job a la vez.
# Despues de un apagon, "StartWhenAvailable" dispara todas las tareas atrasadas juntas
# y en esta PC (Celeron, 8 GB) la satura. Cada run_*.bat llama a este script, que toma
# un mutex global antes de lanzar el comando; los demas esperan su turno.
# El mutex lo libera Windows solo si el proceso muere o se reinicia la PC (no queda trabado).
# Uso: powershell -NoProfile -File shortsbot_lock.ps1 python daily_post.py --channel x
$esperaMaxHoras = 12
$mutex = New-Object System.Threading.Mutex($false, 'Global\ShortsBotQueue')
$tomado = $false
try {
    $t0 = Get-Date
    try {
        $tomado = $mutex.WaitOne([TimeSpan]::FromHours($esperaMaxHoras))
    } catch [System.Threading.AbandonedMutexException] {
        # el job anterior murio sin soltarlo: el turno es nuestro igual
        $tomado = $true
    }
    if (-not $tomado) {
        Write-Output ("[{0:yyyy-MM-dd HH:mm}] [fila] espere {1}h sin turno, abandono" -f (Get-Date), $esperaMaxHoras)
        exit 2
    }
    $espera = [int]((Get-Date) - $t0).TotalSeconds
    if ($espera -ge 5) {
        Write-Output ("[{0:yyyy-MM-dd HH:mm}] [fila] espere {1}s por mi turno" -f (Get-Date), $espera)
    }
    $exe = $args[0]
    $resto = @()
    if ($args.Count -gt 1) { $resto = $args[1..($args.Count - 1)] }
    # SHORTSBOT_MAX_MIN (lo pone run_autobuild.bat): tope de duracion. El 2-dic el autobuild de las 09:00
    # quedo colgado 23 h con el turno tomado y ese dia no se posteo nada; con el tope se corta y libera la fila.
    $maxMin = [double]("0" + $env:SHORTSBOT_MAX_MIN)
    if ($maxMin -le 0) {
        & $exe @resto
        exit $LASTEXITCODE
    }
    $argStr = ($resto | ForEach-Object { '"' + $_ + '"' }) -join ' '
    $p = Start-Process -FilePath $exe -ArgumentList $argStr -NoNewWindow -PassThru
    $null = $p.Handle
    if (-not $p.WaitForExit([int]($maxMin * 60000))) {
        Write-Output ("[{0:yyyy-MM-dd HH:mm}] [fila] paso el tope de {1} min, lo corto para liberar el turno" -f (Get-Date), $maxMin)
        & taskkill /T /F /PID $p.Id | Out-Null
        exit 3
    }
    $p.WaitForExit()
    exit $p.ExitCode
} finally {
    if ($tomado) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
