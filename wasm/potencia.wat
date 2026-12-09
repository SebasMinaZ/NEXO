(module
  ;; media(fuerza, inteligencia, velocidad) = (fuerza + inteligencia + velocidad) / 3
  ;; Los tres parámetros y el resultado son f64: la división no redondea.
  (func (export "media") (param f64 f64 f64) (result f64)
    local.get 0
    local.get 1
    f64.add
    local.get 2
    f64.add
    f64.const 3
    f64.div))
