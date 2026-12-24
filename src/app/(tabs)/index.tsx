import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';

export default function HomeScreen() {
  return (
    <Screen title="RealityCheck" subtitle="Don't just believe it. Investigate it.">
      <Card
        icon="construct"
        title="Under construction"
        description="Claim input and investigations arrive in a later phase."
      />
    </Screen>
  );
}
