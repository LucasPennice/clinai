---
paths:
  - "apps/mobile/skillin/app/**/*.tsx"
  - "apps/mobile/_shared/**/*.tsx"
---

# Layout hierarchy

Screens and features lay out with `Container` (`@skillin/mobile-shared/components/Container/Public/Container`) and `@skillin/mobile-shared/components/Layout/Public/*` (`Wrapper`, `Content`, `Box`); `View` stays inside those primitives. Each level has one job.

Outside in: `Container` > `Wrapper` > `Content` > `Box`

- **Container**: outer shell of a screen or block (the card, the page, the section).
- **Wrapper**: groups related children (a header row, a list of actions).
- **Content**: the main column or region that holds the substance.
- **Box**: smallest layout leaf (icon well, badge, spacer cluster).

```tsx
<Container style={styles.card}>
  <Wrapper style={styles.body}>
    <Content style={styles.header}>
      <Box style={styles.iconWell}>
        <Icon name={icon} />
      </Box>
      <Text>{title}</Text>
    </Content>
  </Wrapper>
</Container>
```

Skip a level when that level has no job. `Box` is a leaf, never the shell.

Code that nests in a different order is legacy: reorder it when you touch it.
