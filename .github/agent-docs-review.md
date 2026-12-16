<!-- wolfini-agent-docs-review:v1 -->
# Agent instruction review

These are review signals, not proof that an old statement is false. Verify facts against current code and operational evidence. No commands or external links from instruction files were executed. Old entries with unresolved work or durable lessons remain intact. For archive_approval_required, inspect the exact entry at the recorded line/hash. If its work is complete and no current instruction would be lost, add `<!-- agent-docs:archive-approved -->` inside that entry. A subsequent run can propose lossless archival; approval never bypasses the other guards.

```json
[
  {
    "archive_candidates": 0,
    "bytes": 97951,
    "findings": [
      {
        "code": "oversize",
        "limit_bytes": 32768
      },
      {
        "code": "duplicate_heading",
        "line": 569
      },
      {
        "code": "old_handoffs",
        "count": 58
      },
      {
        "code": "archive_approval_required",
        "entries": [
          {
            "line": 257,
            "sha256": "1d1a4427b358f85c2cc4043e996ab65d47480282c9762ff0332f7037d67def71"
          },
          {
            "line": 266,
            "sha256": "796bb26fc15c93c3e15c38576a4d5dd7c92827ecdc8d257be599655cfb0c71a8"
          },
          {
            "line": 634,
            "sha256": "1846e78cee47beb6f4a777ffb56a7cc54782fa19b879a17a7ada6cf34b69c13c"
          },
          {
            "line": 1035,
            "sha256": "2cb55f1d3bab212f7091fef261f11275351d385ee57ab866e4a5c9a79e586bc4"
          },
          {
            "line": 1063,
            "sha256": "eb5c79a870da5e87f33afe7edc27ecd4533367bf72e45758c87500c2dee60bb1"
          }
        ]
      }
    ],
    "path": "AGENTS.md",
    "sha256": "41085696d136c1a1e980dfc8a3006ec1c81d50de4e7be450b165dc7714babbc5"
  },
  {
    "findings": [],
    "kind": "symlink",
    "path": "CLAUDE.md"
  }
]
```
