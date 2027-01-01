# Fatura Takibi repository instructions

- Keep the `fatura` integration and its local storage independent of external services. Preserve the installation path, legacy migration semantics and Energy dashboard sources.
- Use only synthetic bills, Home Assistant in-memory Recorder fixtures and anonymized examples. Keep actual bills, configuration, personal details and backups out of code, logs and issues.
- Keep Turkish and English user-facing text aligned. Preserve existing behavior and licenses.
- Long-lived branches are `main` and `dev`; changes use short-lived branches and reviewed pull requests. Required CI checks must keep their names. No direct branch writes by workflows.
- Release versions use YYYY.NN without a v prefix; historical tags stay unchanged. Use the manual release workflow only after required tests pass.
