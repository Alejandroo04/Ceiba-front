# Pruebas Unitarias Centralizadas

Este directorio contiene todas las pruebas unitarias organizadas de manera centralizada siguiendo principios SOLID y buenas prácticas de testing.

## Estructura de Directorios

```
/src/testing/
├── unit/
│   ├── components/          # Pruebas de componentes
│   │   ├── login.component.spec.ts
│   │   └── create-user.component.spec.ts
│   ├── services/           # Pruebas de servicios
│   │   ├── login.service.spec.ts
│   │   └── users.advanced.spec.ts
│   ├── pipes/              # Pruebas de pipes
│   │   └── filter-user-by-name.pipe.spec.ts
│   └── guards/             # Pruebas de guards
│       └── token.guard.spec.ts
├── integration/            # Pruebas de integración (futuro)
└── e2e/                   # Pruebas end-to-end (futuro)
```

## Patrón AAA (Arrange, Act, Assert)

Todas las pruebas siguen el patrón AAA:

- **Arrange**: Configuración de datos y mocks
- **Act**: Ejecución del código bajo prueba
- **Assert**: Verificación de resultados

## Comandos para Ejecutar

### Todas las pruebas unitarias centralizadas
```bash
npm test -- --include="src/testing/unit/**/*.spec.ts"
```

### Pruebas específicas por tipo
```bash
# Solo componentes
npm test -- --include="src/testing/unit/components/*.spec.ts"

# Solo servicios
npm test -- --include="src/testing/unit/services/*.spec.ts"

# Solo pipes
npm test -- --include="src/testing/unit/pipes/*.spec.ts"

# Solo guards
npm test -- --include="src/testing/unit/guards/*.spec.ts"
```

### Script personalizado en package.json
Agregar al package.json:
```json
{
  "scripts": {
    "test:centralized": "ng test --include='src/testing/unit/**/*.spec.ts'",
    "test:components": "ng test --include='src/testing/unit/components/*.spec.ts'",
    "test:services": "ng test --include='src/testing/unit/services/*.spec.ts'",
    "test:pipes": "ng test --include='src/testing/unit/pipes/*.spec.ts'",
    "test:guards": "ng test --include='src/testing/unit/guards/*.spec.ts'"
  }
}
```

## Características de las Pruebas

### Cobertura Completa
- ✅ **FilterUserByNamePipe**: Casos extremos, validaciones, rendimiento
- ✅ **LoginService**: HTTP requests, errores, autenticación
- ✅ **UsersService**: CRUD operations, manejo de errores, validaciones
- ✅ **TokenGuard**: Autenticación, navegación, casos extremos
- ✅ **LoginComponent**: Formularios, validación, integración
- ✅ **CreateUserComponent**: Formularios, validación, creación de usuarios

### Casos de Prueba Avanzados
- **Edge Cases**: Valores límite, entradas vacías, casos extremos
- **Error Handling**: Manejo de errores de red, timeouts, respuestas malformadas
- **Security**: Validación de entrada, sanitización, inyección
- **Performance**: Pruebas de rendimiento y memory leaks
- **Integration**: Compatibilidad con mock services existentes

### Mock Services
Las pruebas utilizan los mock services existentes en `/hacker-rank/test/data/`:
- `LoginMockService`
- `UsersMockService`

## Ventajas de la Estructura Centralizada

1. **Organización**: Fácil localización y mantenimiento
2. **Consistencia**: Estándares uniformes en todas las pruebas
3. **Reutilización**: Helpers y utilities compartidos
4. **Escalabilidad**: Fácil adición de nuevas pruebas
5. **Profesionalidad**: Estructura empresarial estándar

## Futuras Expansiones

### Pruebas de Integración
- Component-Service interactions
- Module integration tests
- API integration tests

### Pruebas E2E
- User journey tests
- Cross-browser testing
- Performance testing

## Comandos de Desarrollo

```bash
# Ejecutar en modo watch
npm test -- --watch --include="src/testing/unit/**/*.spec.ts"

# Generar reporte de cobertura
npm test -- --code-coverage --include="src/testing/unit/**/*.spec.ts"

# Ejecutar con verbose output
npm test -- --verbose --include="src/testing/unit/**/*.spec.ts"
```

## Mejores Prácticas Implementadas

- **Isolation**: Cada prueba es independiente
- **Deterministic**: Resultados consistentes
- **Fast**: Ejecución rápida con mocks
- **Readable**: Nombres descriptivos y estructura clara
- **Maintainable**: Fácil actualización y modificación