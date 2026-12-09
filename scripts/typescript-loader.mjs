import ts from 'typescript'
import fs from 'node:fs/promises'
export async function resolve(specifier, context, next) {
  if (
    specifier.startsWith('.') &&
    context.parentURL?.endsWith('.ts') &&
    !/\.[a-z]+$/i.test(specifier)
  )
    return next(specifier + '.ts', context)
  return next(specifier, context)
}
export async function load(url, context, next) {
  if (url.endsWith('.ts'))
    return {
      format: 'module',
      shortCircuit: true,
      source: ts.transpileModule(await fs.readFile(new URL(url), 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText,
    }
  if (url.endsWith('/lunika-stamp.json'))
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default ' + (await fs.readFile(new URL(url), 'utf8')),
    }
  return next(url, context)
}
