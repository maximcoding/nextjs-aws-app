export type RunTaskEnvironmentOverride = {
  name: string;
  value: string;
};

export type ECSTaskFactoryProps = {
  id: string;
  resultPath: string;
  environmentOverrides: RunTaskEnvironmentOverride[];
};
