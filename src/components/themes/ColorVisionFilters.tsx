const DALTONIZE: Record<string, string> = {
  "daltonize-protan": `1.0000 0.0000 0.0000 0 0
                       0.4789 0.4769 0.0442 0 0
                       0.5973 -0.6887 1.0914 0 0
                       0 0 0 1 0`,

  "daltonize-deutan": `1.0000 0.0000 0.0000 0 0
                       0.1628 0.7250 0.1122 0 0
                       0.4547 -0.6454 1.1907 0 0
                       0 0 0 1 0`,

  "daltonize-tritan": `0.7412 -0.4072 0.6660 0 0
                       0.0751 0.5852 0.3397 0 0
                       0.0000 0.0000 1.0000 0 0
                       0 0 0 1 0`,
};

export default function ColorVisionFilters() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      <defs>
        {Object.entries(DALTONIZE).map(([id, values]) => (
          <filter key={id} id={id} x="0%" y="0%" width="100%" height="100%">
            <feColorMatrix type="matrix" values={values} />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
