// eslint.config.js
import { defineConfig } from "eslint/config";

export default defineConfig([
	{
		"rules": {
			"camelcase": 0,
			"curly": 0,
			"dot-notation": 1,
			"new-cap": 0,
			"no-alert": 0,
			"no-console": 0,
			"no-debugger": 0,
			"no-eval": 0,
			"no-fallthrough": 0,
			"no-global-assign": 0,
			"no-loop-func": 1,
			"no-mixed-spaces-and-tabs": 0,
			"no-new": 0,
			"no-prototype-builtins": 0,
			"no-redeclare": [
				"error",
				{
					"builtinGlobals": true
				}
			],
			"no-trailing-spaces": 1,
			"no-underscore-dangle": 0,
			"no-unused-vars": 0,
			"no-useless-escape": 1,
			"no-use-before-define": 0,
			"quotes": 0,
			"strict": 0
		}
	}
]);
