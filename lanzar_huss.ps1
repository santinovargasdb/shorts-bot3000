# Lanza Pueblo Huss (18:30) y Huss Town (19:00): habilita las dos tareas diarias de posteo.
# Correr SOLO cuando el canal Huss Town tenga el teléfono verificado en YouTube (youtube.com/verify).
# Después avisarle a Claude para que vuelva a prender las alertas ("healthcheck": True en channels_registry.py).
Enable-ScheduledTask -TaskName 'ShortsBot PuebloHuss 1830' | Select-Object TaskName, State
Enable-ScheduledTask -TaskName 'ShortsBot HussTown 1900' | Select-Object TaskName, State
'ShortsBot PuebloHuss 1830', 'ShortsBot HussTown 1900' | ForEach-Object {
    "$_ -> proxima: " + (Get-ScheduledTaskInfo -TaskName $_).NextRunTime.ToString('dd/MM HH:mm')
}
