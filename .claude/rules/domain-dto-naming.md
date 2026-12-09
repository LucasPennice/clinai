---
paths:
  - "packages/domain/**"
  - "packages/api/src/schemas/**"
---

# Domain type naming (`packages/domain`)

- **Persistable entity**: no suffix (`Lesson`, `Checkpoint`, `Progress`, `CheckpointResponse`).
- **API-only shape**: `*Dto` for any shape that exists only for the API and is not a domain entity: an aggregate (`LessonSessionDto` = lesson + checkpoints + responses + progress), a trimmed projection (`LessonListItemDto`), an upload handshake (`CourseThumbnailUploadDto`), a derived payload (`UserFeatureFlagsDto`). The suffix marks a transport shape.
- **Mutation result** that is not an API-only payload of the kinds above: `*Feedback` or `*Result` (`CheckpointAnswerFeedback`, `CompleteLessonResult`).
- **HTTP request shapes** (Zod) live in `@skillin/api` (`packages/api/src/schemas`), never as domain entities.
