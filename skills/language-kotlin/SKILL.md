---
name: language-kotlin
description: Best practices for Kotlin code
---

- Prefer immutable data structures 
  - `val` better that `var`
  - `.map` better than combination of `MutableMap` and `.forEach`
- Do not use `@Suppress("UNCHECKED_CAST")`, prefer runtime checks with `as?`. Usage of `@Suppress` is acceptable in tests
- Do not use double bangs `!!` in production code. It's acceptable in tests
- Keep commas after last function argument
