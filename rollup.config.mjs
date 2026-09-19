import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";

export default {
  input: "src/plugin.ts",
  output: {
    file: "com.danielgeron.tasksbar.sdPlugin/bin/plugin.js",
    format: "cjs",
    sourcemap: true
  },
  plugins: [
    resolve({
      preferBuiltins: true,
      exportConditions: ["node"]
    }),
    commonjs(),
    typescript()
  ]
};