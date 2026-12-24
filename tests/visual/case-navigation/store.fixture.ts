// The verification fixture must never import the real evidence store or Drive integration.
export function useEvidence() { return { tasks: [] }; }
