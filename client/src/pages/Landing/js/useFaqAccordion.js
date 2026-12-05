import { useState } from 'react';

export function useFaqAccordion(defaultOpenIndex = 0) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);

  const toggleIndex = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return {
    openIndex,
    toggleIndex,
  };
}
