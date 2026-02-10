import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock supabase before importing the hook
const mockFrom = vi.fn();
const mockChannel = vi.fn().mockReturnValue({
  on: vi.fn().mockReturnThis(),
  subscribe: vi.fn().mockReturnThis(),
});
const mockRemoveChannel = vi.fn();

vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: mockFrom,
    channel: mockChannel,
    removeChannel: mockRemoveChannel,
  },
}));

function setupMocks({
  restaurant = { id: "rest-1", name: "Test", slug: "test-slug", created_at: "", updated_at: "" } as any,
  tables = [] as any[],
  waitlist = [] as any[],
  restaurantError = null as any,
} = {}) {
  mockFrom.mockImplementation((table: string) => {
    if (table === "restaurants") {
      return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: restaurantError ? null : restaurant,
              error: restaurantError,
            }),
          }),
        }),
      };
    }
    if (table === "tables") {
      return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: tables, error: null }),
          }),
        }),
      };
    }
    if (table === "waitlist") {
      return {
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({ data: waitlist, error: null }),
            }),
          }),
        }),
      };
    }
    return {};
  });
}

// Import after mock setup
import { renderHook, act } from "@testing-library/react";
import { usePublicTables } from "@/hooks/usePublicTables";

describe("usePublicTables", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return waitlist entries when people are waiting", async () => {
    const waitlistEntries = [
      {
        id: "w1",
        restaurant_id: "rest-1",
        customer_name: "Maria",
        party_size: 2,
        status: "waiting",
        created_at: new Date().toISOString(),
        seated_at: null,
        table_id: null,
      },
    ];

    setupMocks({ waitlist: waitlistEntries });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => usePublicTables("test-slug"));
      hookResult = result;
    });

    expect(hookResult.current.loading).toBe(false);
    expect(hookResult.current.waitlist).toHaveLength(1);
    expect(hookResult.current.waitlist[0].customer_name).toBe("Maria");
    expect(hookResult.current.waitlist[0].party_size).toBe(2);

    // Verify the total calculation used in PublicView
    const totalWaitingPeople = hookResult.current.waitlist.reduce(
      (acc: number, entry: any) => acc + entry.party_size,
      0
    );
    expect(totalWaitingPeople).toBe(2);
  });

  it("should return empty waitlist when no one is waiting", async () => {
    setupMocks({ waitlist: [] });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => usePublicTables("test-slug"));
      hookResult = result;
    });

    expect(hookResult.current.loading).toBe(false);
    expect(hookResult.current.waitlist).toHaveLength(0);
  });

  it("should set error when restaurant is not found", async () => {
    setupMocks({ restaurantError: { message: "not found" } });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => usePublicTables("invalid-slug"));
      hookResult = result;
    });

    expect(hookResult.current.loading).toBe(false);
    expect(hookResult.current.error).toBe("Restaurante não encontrado");
  });
});
