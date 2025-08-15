# abilities-def.md

## Descripción
Define `G.abilities`: conjunto de 4 habilidades, cada una con:
- **name**: nombre mostrado.
- **cost**: ATP requerido.
- **cd**: cooldown en segundos.
- **use()**: función que ejecuta la habilidad y retorna `true` si tuvo éxito.

## Habilidades

### 1 — Crear neurona (Glu)
- Crea una neurona en la posición de la glía, usando el tipo seleccionado (`G.build.selType` o `"Glu"` por defecto).
- Resta `cost` ATP.

### 2 — Campo oligodendro
- Invoca una zona tipo `"oligo"` en la posición de la glía mediante `G.Systems.addZone`.
- Resta `cost` ATP.

### 3 — Parche astroglial
- Cura HP de la glía (`+20`, hasta máximo) y añade ATP (`+15`, hasta máximo).
- Resta `cost` ATP.

### 4 — Microglía aliada
- Invoca un aliado en la posición de la glía que ataca enemigos (`G.Systems.spawnFriend`).
- Resta `cost` ATP.
