/** Estado de la interfaz que no se guarda con el montaje: selección, modo múltiple, foco armado. */
export class UiState {
  readonly selected = new Set<string>()
  /** Foco principal: el que muestra el inspector. */
  primary: string | null = null
  multi = false
  actor: string | null = null
  /** Tipo de foco del catálogo elegido para colocar con un toque. */
  arm: string | null = null

  private readonly listeners = new Set<() => void>()

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn())
  }

  /** Elige un foco; con `add` lo alterna dentro de la selección actual. */
  select(id: string, add: boolean): void {
    if (add) {
      if (this.selected.has(id)) {
        this.selected.delete(id)
        if (this.primary === id) this.primary = [...this.selected].pop() ?? null
      } else {
        this.selected.add(id)
        this.primary = id
      }
    } else {
      this.actor = null
      this.selected.clear()
      this.selected.add(id)
      this.primary = id
    }
    this.emit()
  }

  /** Selecciona o deselecciona de golpe los focos de un grupo (mismo tipo). */
  toggleGroup(ids: string[], add: boolean): void {
    if (ids.every((i) => this.selected.has(i))) {
      ids.forEach((i) => this.selected.delete(i))
      this.primary = [...this.selected].pop() ?? null
    } else {
      if (!add) this.selected.clear()
      ids.forEach((i) => this.selected.add(i))
      this.primary = ids[ids.length - 1] ?? null
    }
    this.emit()
  }

  selectAll(ids: string[]): void {
    ids.forEach((i) => this.selected.add(i))
    this.primary = ids[ids.length - 1] ?? null
    this.emit()
  }

  clear(): void {
    this.selected.clear()
    this.primary = null
    this.actor = null
    this.emit()
  }

  /** Olvida selecciones de focos que ya no existen. */
  prune(validIds: ReadonlySet<string>): void {
    let changed = false
    for (const id of [...this.selected]) {
      if (!validIds.has(id)) {
        this.selected.delete(id)
        changed = true
      }
    }
    if (this.primary && !validIds.has(this.primary)) {
      this.primary = [...this.selected].pop() ?? null
      changed = true
    }
    if (changed) this.emit()
  }

  toggleMulti(): void {
    this.multi = !this.multi
    this.emit()
  }

  setActor(id: string | null): void {
    this.actor = id
    this.emit()
  }

  setArm(type: string | null): void {
    this.arm = type
    this.emit()
  }

  /** Se eligió un personaje en el escenario: se selecciona y se avisa (la interfaz abre su hoja). */
  pickActor(id: string): void {
    // Elegir un personaje deja sin elegir los focos: la tarjeta muestra solo una cosa.
    this.selected.clear()
    this.primary = null
    this.setActor(id)
    this.actorPicked.forEach((fn) => fn(id))
  }

  /** Avisos de `pickActor`. */
  readonly actorPicked = new Set<(id: string) => void>()
}
