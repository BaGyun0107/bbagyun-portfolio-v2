interface FlowLink {
  from: string;
  to: string;
}

/**
 * 같은 단계에서 갈라져 나온 이웃을 한 묶음으로 합친다.
 * 셋 중 하나만 거치는 갈래를 차례로 늘어놓으면 모두 거치는 순서처럼 읽히기 때문이다.
 */
export const groupFlowBranches = <Step extends { id: string }>(
  steps: readonly Step[],
  links: readonly FlowLink[]
): Step[][] => {
  const getOrigins = (id: string): string =>
    links
      .filter(({ to }) => to === id)
      .map(({ from }) => from)
      .sort()
      .join('|');

  return steps.reduce<Step[][]>((groups, step) => {
    const origins = getOrigins(step.id);
    const last = groups.at(-1);
    if (last && origins && origins === getOrigins(last[0].id)) return [...groups.slice(0, -1), [...last, step]];

    return [...groups, [step]];
  }, []);
};
