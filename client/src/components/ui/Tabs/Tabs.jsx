import * as RadixTabs from '@radix-ui/react-tabs';
import './Tabs.css';

export default function Tabs({ items = [], value, defaultValue, onValueChange }) {
  const firstValue = defaultValue || items[0]?.value;

  return (
    <RadixTabs.Root
      className="tabs"
      value={value}
      defaultValue={value === undefined ? firstValue : undefined}
      onValueChange={onValueChange}
    >
      <RadixTabs.List className="tabs__list">
        {items.map((item) => (
          <RadixTabs.Trigger key={item.value} value={item.value} className="tabs__trigger">
            {item.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) => (
        <RadixTabs.Content key={item.value} value={item.value} className="tabs__content">
          {item.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
