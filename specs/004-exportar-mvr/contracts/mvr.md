# Contrato: archivo MVR

**Archivo**: `planta-de-focos.mvr`. Es un zip (STORED) con `GeneralSceneDescription.xml` en la raíz y, en P3, `escenario.glb`.

```xml
<?xml version="1.0" encoding="UTF-8" standalone="no" ?>
<GeneralSceneDescription verMajor="1" verMinor="5" provider="Mesa de luces" providerVersion="<versión app>">
  <UserData/>
  <Scene>
    <Layers>
      <Layer name="Focos" uuid="<v5 mesa-luces/layer>">
        <ChildList>
          <Fixture name="<nombre>" uuid="<v5 mesa-luces/id>">
            <Matrix>{u}{v}{w}{o}</Matrix>
            <GDTFSpec>Generic@<Tipo>.gdtf</GDTFSpec>
            <GDTFMode>Dimmer</GDTFMode>
            <FixtureID><canal></FixtureID>
            <FixtureIDNumeric><canal></FixtureIDNumeric>
            <UnitNumber><canal></UnitNumber>
            <Addresses><Address break="0"><canal></Address></Addresses>
          </Fixture>
        </ChildList>
      </Layer>
    </Layers>
  </Scene>
</GeneralSceneDescription>
```

## Reglas

- Los focos van en orden de canal.
- Unidades en mm, con ejes X derecha, Y hacia el fondo y Z arriba. `o` = posición convertida.
- `u`, `v` y `w` son ortonormales y `w` apunta en sentido contrario al haz. Cada vector se escribe con 6 decimales.
- Los uuid son iguales en cada exportación del mismo montaje.
- El zip lo abre cualquier descompresor estándar (cabeceras locales, directorio central y CRC32 correctos).
