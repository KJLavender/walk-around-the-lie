// Lens Studio imports scripts without the .ts extension; teach Node to do the same.
import {registerHooks} from "node:module"

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/.test(specifier)) {
      return next(`${specifier}.ts`, context)
    }
    return next(specifier, context)
  },
})
