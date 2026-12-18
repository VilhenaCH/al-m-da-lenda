import { fireEvent, act } from "@testing-library/react";
import { vi } from "vitest";
export function segurar(botao: HTMLElement) {
  vi.useFakeTimers();
  try {
    fireEvent.keyDown(botao, { key: " " });
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    fireEvent.keyUp(botao, { key: " " });
  } finally {
    vi.useRealTimers();
  }
}
