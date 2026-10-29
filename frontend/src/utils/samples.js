// Predefined code samples across supported languages with deterministic demo analyses

export const SAMPLES = {
  java: {
    title: "Java - Memory Leak in Cache",
    code: `package com.example.cache;

import java.util.ArrayList;
import java.util.List;

public class UserSessionManager {
    // Potential issue: static list accumulating sessions indefinitely without cleanup
    private static final List<String> activeSessions = new ArrayList<>();

    public void registerSession(String userId) {
        if (userId != null && !userId.trim().isEmpty()) {
            activeSessions.add(userId);
            System.out.println("Session registered: " + userId);
        }
    }

    public boolean isUserActive(String userId) {
        for (String session : activeSessions) {
            if (session.equals(userId)) {
                return true;
            }
        }
        return false;
    }
}`,
    analyses: {
      explain: {
        summary: "The code defines a Java session manager class `UserSessionManager` using an in-memory list to track active user IDs.",
        purpose: "Tracks active user sessions in an application and checks whether a given user is currently active.",
        stepByStep: [
          "Defines `activeSessions` as a static `ArrayList` holding active user session IDs across all instances.",
          "The `registerSession` method validates that the incoming `userId` is non-null and non-empty, then appends it to `activeSessions`.",
          "The `isUserActive` method iterates through the list linearly to test whether the provided `userId` exists."
        ],
        functionsAndVariables: [
          "`activeSessions`: Static list holding all registered sessions. Persists for the lifetime of the JVM.",
          "`registerSession(String userId)`: Appends an ID if valid.",
          "`isUserActive(String userId)`: Linear O(N) search through sessions."
        ],
        expectedBehavior: "Allows registering user session identifiers and verifying if an identifier was previously registered.",
        edgeCases: [
          "Thread safety: Concurrent access from multiple threads will cause `ConcurrentModificationException` or data corruption.",
          "Memory leak: Sessions are never removed or expired, leading to unbounded heap growth (`OutOfMemoryError`).",
          "Duplicate entries: Registering the same user multiple times adds duplicate records."
        ],
        complexity: {
          timeComplexity: "O(1) amortized for registration, O(N) for lookup",
          spaceComplexity: "O(N) where N is the total number of sessions ever created"
        }
      },
      debug: {
        issues: [
          {
            severity: "CRITICAL",
            title: "Memory Leak via Unbounded Static Collection",
            location: "Line 8: private static final List<String> activeSessions = new ArrayList<>();",
            explanation: "Static collections hold strong references to objects throughout the lifecycle of the JVM classloader. Without an eviction policy or removal method, heap memory will continually grow until OutOfMemoryError.",
            suggestedFix: "Replace with a bounded ConcurrentHashMap, an LRU cache, or use a time-to-live (TTL) expiration structure like Caffeine or Guava Cache."
          },
          {
            severity: "HIGH",
            title: "Non-Thread-Safe Collection",
            location: "Line 8: new ArrayList<>()",
            explanation: "ArrayList is not synchronized. In a multi-threaded web environment, concurrent mutations can cause silent data loss or ConcurrentModificationException.",
            suggestedFix: "Use ConcurrentHashMap.newKeySet() or Collections.synchronizedSet."
          },
          {
            severity: "MEDIUM",
            title: "Inefficient Linear Search",
            location: "Lines 17-22: for (String session : activeSessions)",
            explanation: "Searching an ArrayList is O(N). A Set data structure offers O(1) average lookup time.",
            suggestedFix: "Use a Set<String> instead of List<String>."
          }
        ],
        correctedCode: `package com.example.cache;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public class UserSessionManager {
    // Thread-safe set with O(1) lookups and no duplicates
    private static final Set<String> activeSessions = ConcurrentHashMap.newKeySet();

    public void registerSession(String userId) {
        if (userId != null && !userId.trim().isEmpty()) {
            activeSessions.add(userId.trim());
        }
    }

    public void terminateSession(String userId) {
        if (userId != null) {
            activeSessions.remove(userId.trim());
        }
    }

    public boolean isUserActive(String userId) {
        return userId != null && activeSessions.contains(userId.trim());
    }

    public int getActiveCount() {
        return activeSessions.size();
    }
}`,
        remainingUncertainty: "For enterprise distributed production, consider Redis rather than in-memory JVM structures for multi-node scalability."
      },
      improve: {
        summary: "Refactored to provide thread safety, O(1) lookups, session termination, and clean boundary encapsulation.",
        refactoredCode: `package com.example.cache;

import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe manager for tracking active user session identifiers.
 */
public class UserSessionManager {
    private final Set<String> activeSessions;

    public UserSessionManager() {
        this.activeSessions = ConcurrentHashMap.newKeySet();
    }

    public boolean registerSession(String userId) {
        if (userId == null || userId.isBlank()) {
            return false;
        }
        return activeSessions.add(userId.trim());
    }

    public boolean terminateSession(String userId) {
        if (userId == null) {
            return false;
        }
        return activeSessions.remove(userId.trim());
    }

    public boolean isUserActive(String userId) {
        return userId != null && activeSessions.contains(userId.trim());
    }

    public int getActiveSessionCount() {
        return activeSessions.size();
    }
}`,
        changes: [
          "Converted static list to an instance-based ConcurrentHashMap key set for thread safety.",
          "Replaced O(N) linear scan with O(1) Set membership lookup.",
          "Added `terminateSession` to prevent memory leaks by permitting session cleanup.",
          "Added input normalization and validation using Java string inspection."
        ]
      },
      tests: {
        framework: "JUnit 5",
        testCode: `package com.example.cache;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UserSessionManagerTest {
    private UserSessionManager manager;

    @BeforeEach
    void setUp() {
        manager = new UserSessionManager();
    }

    @Test
    @DisplayName("Should successfully register and verify an active session")
    void testRegisterAndVerifyActive() {
        assertTrue(manager.registerSession("user-101"));
        assertTrue(manager.isUserActive("user-101"));
    }

    @Test
    @DisplayName("Should return false for non-existent session")
    void testNonExistentUser() {
        assertFalse(manager.isUserActive("unknown-user"));
    }

    @Test
    @DisplayName("Should gracefully reject null or blank user IDs")
    void testNullOrBlankUserId() {
        assertFalse(manager.registerSession(null));
        assertFalse(manager.registerSession("   "));
        assertFalse(manager.isUserActive(null));
    }

    @Test
    @DisplayName("Should terminate session and remove from active list")
    void testTerminateSession() {
        manager.registerSession("user-202");
        assertTrue(manager.terminateSession("user-202"));
        assertFalse(manager.isUserActive("user-202"));
    }
}`
      },
      complexity: {
        timeComplexity: "O(1) for registerSession, terminateSession, and isUserActive",
        spaceComplexity: "O(N) proportional to the number of concurrent active sessions",
        notes: "Using a hash set eliminates the O(N) search penalty from the original implementation."
      }
    }
  },

  python: {
    title: "Python - Recursive Fibonacci with Missing Memoization",
    code: `def fibonacci(n):
    # Calculates n-th fibonacci number
    if n < 0:
        raise ValueError("n must be non-negative")
    if n == 0:
        return 0
    if n == 1:
        return 1
    return fibonacci(n - 1) + fibonacci(n - 2)

# Calculate 35th fibonacci
print(fibonacci(35))`,
    analyses: {
      explain: {
        summary: "Calculates the n-th Fibonacci number using naive double-recursion.",
        purpose: "Generates terms in the Fibonacci sequence defined as F(0)=0, F(1)=1, and F(n)=F(n-1)+F(n-2).",
        stepByStep: [
          "Validates that `n >= 0`, raising a `ValueError` for negative inputs.",
          "Checks base cases: returns 0 when n=0, and 1 when n=1.",
          "Recursively calls `fibonacci(n-1)` and `fibonacci(n-2)` and adds the results together."
        ],
        functionsAndVariables: [
          "`fibonacci(n)`: Main recursive function.",
          "`n`: Non-negative integer index."
        ],
        expectedBehavior: "Returns the n-th Fibonacci number, but performs poorly for n > 30.",
        edgeCases: [
          "Negative numbers correctly raise `ValueError`.",
          "Values of `n > 900` will hit Python's `RecursionError`.",
          "Extremely high redundant recomputation: fibonacci(35) invokes over 29 million function calls."
        ],
        complexity: {
          timeComplexity: "O(2^n) exponential time",
          spaceComplexity: "O(n) auxiliary call stack depth"
        }
      },
      debug: {
        issues: [
          {
            severity: "CRITICAL",
            title: "Exponential Time Complexity Due to Redundant Calls",
            location: "Line 9: return fibonacci(n - 1) + fibonacci(n - 2)",
            explanation: "Each call branches into two recursive sub-calls, recalculating the same sub-problems repeatedly.",
            suggestedFix: "Use memoization (e.g. `@functools.lru_cache`) or an iterative bottom-up O(N) approach."
          },
          {
            severity: "HIGH",
            title: "Call Stack Limit Vulnerability",
            location: "Line 9: return fibonacci(n - 1) + fibonacci(n - 2)",
            explanation: "Deep recursion risks triggering Python's default recursion limit (usually 1000).",
            suggestedFix: "Use iterative calculation with two tracking variables."
          }
        ],
        correctedCode: `from functools import lru_cache

@lru_cache(maxsize=None)
def fibonacci(n: int) -> int:
    """Calculate the n-th Fibonacci number with O(N) memoization."""
    if n < 0:
        raise ValueError("n must be non-negative")
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

# Or iterative approach:
def fibonacci_iterative(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
        remainingUncertainty: "For astronomical values of n (e.g. n > 1,000,000), matrix exponentiation O(log n) is optimal."
      },
      improve: {
        summary: "Refactored into an iterative O(N) solution with O(1) space, complete with type hints and docstrings.",
        refactoredCode: `def fibonacci(n: int) -> int:
    """
    Computes the n-th Fibonacci number iteratively.

    Time Complexity: O(n)
    Space Complexity: O(1)
    """
    if not isinstance(n, int):
        raise TypeError("Input n must be an integer")
    if n < 0:
        raise ValueError("Input n must be a non-negative integer")
    if n <= 1:
        return n

    prev, current = 0, 1
    for _ in range(2, n + 1):
        prev, current = current, prev + current

    return current`,
        changes: [
          "Replaced O(2^n) recursion with an O(n) iterative loop.",
          "Reduced auxiliary space from O(n) stack frames to O(1) scalar memory.",
          "Added strict type checking and docstring documentation.",
          "Prevented stack overflow recursion limits entirely."
        ]
      },
      tests: {
        framework: "pytest",
        testCode: `import pytest
from fibonacci import fibonacci

def test_fibonacci_base_cases():
    assert fibonacci(0) == 0
    assert fibonacci(1) == 1

def test_fibonacci_small_values():
    assert fibonacci(2) == 1
    assert fibonacci(3) == 2
    assert fibonacci(4) == 3
    assert fibonacci(10) == 55

def test_fibonacci_large_value():
    # Should execute in microseconds without hanging
    assert fibonacci(50) == 12586269025

def test_negative_input_raises_value_error():
    with pytest.raises(ValueError, match="non-negative"):
        fibonacci(-5)

def test_invalid_type_raises_type_error():
    with pytest.raises(TypeError):
        fibonacci("ten")`
      },
      complexity: {
        timeComplexity: "O(n) linear time",
        spaceComplexity: "O(1) constant auxiliary space",
        notes: "Iterative execution eliminates exponential branching and call-stack consumption."
      }
    }
  },

  javascript: {
    title: "JavaScript - Unhandled Async Promise & Race Condition",
    code: `async function fetchUserData(userId) {
    let cache = {};
    if (cache[userId]) {
        return cache[userId];
    }
    
    // Potential issue: cache is re-instantiated on every call
    // Potential issue: Missing try/catch block for network rejection
    const response = await fetch('/api/users/' + userId);
    const data = await response.json();
    cache[userId] = data;
    return data;
}`,
    analyses: {
      explain: {
        summary: "Asynchronous function that attempts to fetch and cache user profile information by ID.",
        purpose: "Fetches user data from an API endpoint with an intended caching layer to prevent redundant network calls.",
        stepByStep: [
          "Initializes an empty object `cache = {}` inside local function scope.",
          "Checks if `cache[userId]` exists and returns it.",
          "Performs asynchronous `fetch` request to `/api/users/{userId}`.",
          "Parses response as JSON, assigns it to local `cache`, and returns."
        ],
        functionsAndVariables: [
          "`fetchUserData(userId)`: Async function accepting user ID.",
          "`cache`: Local object that is re-created on each call."
        ],
        expectedBehavior: "Intended to cache results, but fails because `cache` is local to each invocation.",
        edgeCases: [
          "Network errors or 4xx/5xx HTTP responses will reject without error handling.",
          "`response.ok` is not verified before parsing JSON.",
          "Race conditions if called concurrently for the same user."
        ],
        complexity: {
          timeComplexity: "O(1) excluding network I/O latency",
          spaceComplexity: "O(1) locally"
        }
      },
      debug: {
        issues: [
          {
            severity: "CRITICAL",
            title: "Non-Persistent Local Cache Variable",
            location: "Line 2: let cache = {};",
            explanation: "Defining the cache inside the function creates a brand new empty dictionary every time the function runs, making the cache completely useless.",
            suggestedFix: "Move cache outside the function scope (e.g. Map or module closure)."
          },
          {
            severity: "HIGH",
            title: "Missing HTTP Error Check & Error Handling",
            location: "Lines 8-9: const response = await fetch(...)",
            explanation: "Fetch does not reject on HTTP 404 or 500 errors. response.ok must be checked, and a try/catch block is necessary for network drops.",
            suggestedFix: "Check response.ok and wrap in try/catch block."
          }
        ],
        correctedCode: `// Persistent module-level cache
const userCache = new Map();

async function fetchUserData(userId) {
    if (!userId) {
        throw new Error('Valid userId is required');
    }
    
    if (userCache.has(userId)) {
        return userCache.get(userId);
    }
    
    try {
        const response = await fetch(\`/api/users/\${encodeURIComponent(userId)}\`);
        if (!response.ok) {
            throw new Error(\`Failed to fetch user \${userId}: HTTP \${response.status}\`);
        }
        const data = await response.json();
        userCache.set(userId, data);
        return data;
    } catch (err) {
        console.error('fetchUserData error:', err);
        throw err;
    }
}`,
        remainingUncertainty: "In client-side applications, consider using TanStack React Query for automatic caching, deduping, and retry semantics."
      },
      improve: {
        summary: "Refactored with persistent Map cache, input sanitization, error boundaries, and promise deduping.",
        refactoredCode: `const userCache = new Map();
const inFlightRequests = new Map();

/**
 * Fetches user profile with caching and duplicate in-flight request deduping.
 */
export async function fetchUserData(userId) {
  if (!userId || typeof userId !== 'string') {
    throw new TypeError('userId must be a non-empty string');
  }

  if (userCache.has(userId)) {
    return userCache.get(userId);
  }

  // Deduplicate concurrent calls for the same userId
  if (inFlightRequests.has(userId)) {
    return inFlightRequests.get(userId);
  }

  const promise = (async () => {
    try {
      const res = await fetch(\`/api/users/\${encodeURIComponent(userId)}\`);
      if (!res.ok) {
        throw new Error(\`HTTP \${res.status}: \${res.statusText}\`);
      }
      const data = await res.json();
      userCache.set(userId, data);
      return data;
    } finally {
      inFlightRequests.delete(userId);
    }
  })();

  inFlightRequests.set(userId, promise);
  return promise;
}`,
        changes: [
          "Promoted cache to module level using Map for efficient key lookups.",
          "Added concurrent request deduplication to avoid duplicate API calls.",
          "Checked response.ok before parsing JSON.",
          "Sanitized userId in URL with encodeURIComponent."
        ]
      },
      tests: {
        framework: "Jest / Vitest",
        testCode: `import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchUserData } from './userApi';

describe('fetchUserData', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should fetch user data and cache subsequent requests', async () => {
    const mockUser = { id: 'usr-1', name: 'Alice' };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockUser,
    });

    const data1 = await fetchUserData('usr-1');
    const data2 = await fetchUserData('usr-1');

    expect(data1).toEqual(mockUser);
    expect(data2).toEqual(mockUser);
    // Should only call fetch once due to cache
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('should throw an error on HTTP failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    });

    await expect(fetchUserData('invalid-id')).rejects.toThrow('HTTP 404');
  });
});`
      },
      complexity: {
        timeComplexity: "O(1) on cache hit; network bound on cache miss",
        spaceComplexity: "O(U) where U is the number of cached user profiles",
        notes: "In-flight deduping prevents stampede on high-frequency requests."
      }
    }
  },

  typescript: {
    title: "TypeScript - Generic Repository with Unsafe Types",
    code: `export interface Entity {
    id: string;
    createdAt: Date;
}

export class Repository<T extends Entity> {
    private items: any[] = [];

    add(item: any): void {
        this.items.push(item);
    }

    findById(id: string): any {
        return this.items.find(x => x.id === id);
    }

    getAll(): any[] {
        return this.items;
    }
}`,
    analyses: {
      explain: {
        summary: "A TypeScript generic repository pattern implementation meant to encapsulate in-memory CRUD operations.",
        purpose: "Provides a typed collection store for domain entities extending an Entity interface.",
        stepByStep: [
          "Defines `Entity` interface requiring `id` and `createdAt`.",
          "Declares generic class `Repository<T extends Entity>`.",
          "Implements `add`, `findById`, and `getAll` methods, but uses `any` instead of `T`."
        ],
        functionsAndVariables: [
          "`Entity`: Base interface with id and timestamp.",
          "`Repository<T>`: Generic repository class."
        ],
        expectedBehavior: "Manages items of type T, but type safety is lost due to `any` usage.",
        edgeCases: [
          "Passes `any` into `add(item)` bypassing compiler safety.",
          "`getAll()` returns mutable reference to internal array."
        ],
        complexity: {
          timeComplexity: "O(1) for add, O(N) for findById",
          spaceComplexity: "O(N)"
        }
      },
      debug: {
        issues: [
          {
            severity: "HIGH",
            title: "Type Safety Defeated by 'any' Types",
            location: "Lines 7, 9, 13, 17",
            explanation: "Using `any` defeats the purpose of the generic type parameter `T`.",
            suggestedFix: "Use type parameter `T` throughout method signatures and internal array."
          },
          {
            severity: "MEDIUM",
            title: "Internal State Exposure",
            location: "Line 18: return this.items;",
            explanation: "Returning `this.items` gives external code direct mutation access to private storage.",
            suggestedFix: "Return a shallow clone `[...this.items]` or `readonly T[]`."
          }
        ],
        correctedCode: `export interface Entity {
    id: string;
    createdAt: Date;
}

export class Repository<T extends Entity> {
    private items: T[] = [];

    add(item: T): void {
        this.items.push(item);
    }

    findById(id: string): T | undefined {
        return this.items.find(x => x.id === id);
    }

    getAll(): readonly T[] {
        return [...this.items];
    }
}`
      },
      improve: {
        summary: "Fully typed with generic constraints, defensive cloning, and duplicate ID prevention.",
        refactoredCode: `export interface Entity {
  readonly id: string;
  readonly createdAt: Date;
}

export class Repository<T extends Entity> {
  private readonly items = new Map<string, T>();

  public add(item: T): boolean {
    if (this.items.has(item.id)) {
      return false; // prevent duplicate IDs
    }
    this.items.set(item.id, Object.freeze({ ...item }));
    return true;
  }

  public findById(id: string): T | undefined {
    return this.items.get(id);
  }

  public getAll(): readonly T[] {
    return Array.from(this.items.values());
  }

  public count(): number {
    return this.items.size;
  }
}`,
        changes: [
          "Migrated from array to Map for O(1) ID lookups.",
          "Prevented duplicate IDs on insertion.",
          "Returned immutable readonly slices to prevent external state corruption."
        ]
      },
      tests: {
        framework: "Vitest / TypeScript",
        testCode: `import { describe, it, expect } from 'vitest';
import { Repository, Entity } from './repository';

interface User extends Entity {
  name: string;
}

describe('Repository', () => {
  it('should add and retrieve entities safely', () => {
    const repo = new Repository<User>();
    const user: User = { id: 'u-1', createdAt: new Date(), name: 'Bob' };
    
    expect(repo.add(user)).toBe(true);
    expect(repo.findById('u-1')?.name).toBe('Bob');
  });

  it('should reject duplicate entity IDs', () => {
    const repo = new Repository<User>();
    const user: User = { id: 'u-1', createdAt: new Date(), name: 'Bob' };
    repo.add(user);
    expect(repo.add(user)).toBe(false);
  });
});`
      },
      complexity: {
        timeComplexity: "O(1) lookup and insertion with Map",
        spaceComplexity: "O(N)"
      }
    }
  },

  c: {
    title: "C - Memory Leak & Buffer Overflow",
    code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* duplicate_and_reverse(const char* input) {
    // Potential issue: No check for NULL input
    int len = strlen(input);
    // Potential issue: malloc without +1 for null-terminator
    char* copy = (char*)malloc(len);
    
    for (int i = 0; i < len; i++) {
        copy[i] = input[len - 1 - i];
    }
    // Missing null terminator assignment!
    return copy;
}

int main() {
    char* rev = duplicate_and_reverse("Hello");
    printf("Reversed: %s\\n", rev);
    // Potential issue: memory allocated with malloc is never freed!
    return 0;
}`,
    analyses: {
      explain: {
        summary: "C utility function designed to create a dynamically allocated reversed copy of a C-string.",
        purpose: "Reverses an input string into a new dynamically allocated buffer on the heap.",
        stepByStep: [
          "Computes length of input with `strlen`.",
          "Allocates `len` bytes with `malloc`.",
          "Copies characters backwards into `copy` buffer.",
          "Returns pointer to caller."
        ],
        functionsAndVariables: [
          "`duplicate_and_reverse`: Reverses input string.",
          "`copy`: Heap buffer allocated with malloc."
        ],
        expectedBehavior: "Expected to print reversed string 'olleH', but has severe undefined behavior bugs.",
        edgeCases: [
          "Null pointer input dereferenced in `strlen` triggers segmentation fault.",
          "Missing `+ 1` on `malloc` causes buffer overflow when reading beyond buffer bounds.",
          "Missing null terminator `\\0`."
        ],
        complexity: {
          timeComplexity: "O(N) where N is string length",
          spaceComplexity: "O(N) for heap buffer"
        }
      },
      debug: {
        issues: [
          {
            severity: "CRITICAL",
            title: "Buffer Overflow via Missing Null Terminator Allocation",
            location: "Line 9: char* copy = (char*)malloc(len);",
            explanation: "strlen returns the count of printable characters excluding the null terminator '\\0'. Allocating only 'len' bytes leaves no room for '\\0', causing undefined behavior and buffer over-read in printf.",
            suggestedFix: "Allocate malloc(len + 1) and set copy[len] = '\\0'."
          },
          {
            severity: "HIGH",
            title: "Memory Leak in Caller",
            location: "Line 21: char* rev = duplicate_and_reverse(\"Hello\");",
            explanation: "The heap pointer 'rev' is never released with free(rev), causing memory leaks.",
            suggestedFix: "Always call free(rev) when done."
          },
          {
            severity: "HIGH",
            title: "NULL Pointer Dereference Vulnerability",
            location: "Line 7: int len = strlen(input);",
            explanation: "Passing NULL crashes the program.",
            suggestedFix: "Add `if (input == NULL) return NULL;`."
          }
        ],
        correctedCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* duplicate_and_reverse(const char* input) {
    if (input == NULL) {
        return NULL;
    }
    
    size_t len = strlen(input);
    // Allocate space for characters plus null-terminator
    char* copy = (char*)malloc(len + 1);
    if (copy == NULL) {
        return NULL; // Allocation failure guard
    }
    
    for (size_t i = 0; i < len; i++) {
        copy[i] = input[len - 1 - i];
    }
    copy[len] = '\\0'; // Explicit null-termination
    return copy;
}

int main(void) {
    char* rev = duplicate_and_reverse("Hello");
    if (rev != NULL) {
        printf("Reversed: %s\\n", rev);
        free(rev); // Prevent memory leak
        rev = NULL;
    }
    return 0;
}`
      },
      improve: {
        summary: "Enhanced C code with defensive NULL checks, size_t indexing, malloc error checking, and cleanup.",
        refactoredCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/**
 * Creates a reversed copy of input. Caller is responsible for freeing the buffer.
 */
char* duplicate_and_reverse(const char* input) {
    if (!input) return NULL;
    
    size_t len = strlen(input);
    char* copy = malloc(len + 1);
    if (!copy) return NULL;
    
    for (size_t i = 0; i < len; i++) {
        copy[i] = input[len - 1 - i];
    }
    copy[len] = '\\0';
    return copy;
}`,
        changes: [
          "Allocated len + 1 bytes to house the null terminator.",
          "Guarded against NULL input and malloc failures.",
          "Used size_t rather than signed int for memory offsets."
        ]
      },
      tests: {
        framework: "Criterion / Unity",
        testCode: `#include <assert.h>
#include <string.h>
#include <stdlib.h>

void test_reverse_normal(void) {
    char* res = duplicate_and_reverse("world");
    assert(strcmp(res, "dlrow") == 0);
    free(res);
}

void test_reverse_empty(void) {
    char* res = duplicate_and_reverse("");
    assert(strcmp(res, "") == 0);
    free(res);
}

void test_reverse_null(void) {
    char* res = duplicate_and_reverse(NULL);
    assert(res == NULL);
}`
      },
      complexity: {
        timeComplexity: "O(N) linear time",
        spaceComplexity: "O(N) dynamically allocated heap memory"
      }
    }
  },

  cpp: {
    title: "C++ - Raw Pointer Resource Leak vs RAII",
    code: `#include <iostream>
#include <string>

class DatabaseConnection {
public:
    DatabaseConnection(const std::string& connStr) {
        std::cout << "Connected to: " << connStr << "\\n";
    }
    ~DatabaseConnection() {
        std::cout << "Connection closed.\\n";
    }
    void executeQuery(const std::string& query) {
        if (query.empty()) throw std::runtime_error("Empty query");
        std::cout << "Executing: " << query << "\\n";
    }
};

void processData(const std::string& query) {
    // Potential issue: Raw pointer without RAII
    DatabaseConnection* db = new DatabaseConnection("db://prod:5432");
    
    // If executeQuery throws, delete db is skipped, causing memory and connection leak!
    db->executeQuery(query);
    
    delete db;
}`,
    analyses: {
      explain: {
        summary: "Demonstrates C++ resource management with raw pointer allocation susceptible to exception leaks.",
        purpose: "Connects to a database, runs a SQL query, and cleans up the connection.",
        stepByStep: [
          "`DatabaseConnection` encapsulates connection setup in constructor and teardown in destructor.",
          "`processData` allocates a new instance on the heap using `new`.",
          "Calls `executeQuery(query)` which may throw a `runtime_error`.",
          "Attempts to call `delete db`."
        ],
        functionsAndVariables: [
          "`DatabaseConnection`: Resource class.",
          "`processData`: Worker function using heap pointer."
        ],
        expectedBehavior: "Executes query and disconnects, but leaks if an exception occurs.",
        edgeCases: [
          "Exception safety failure: If `executeQuery` throws, `delete db` is never reached.",
          "Violation of RAII (Resource Acquisition Is Initialization) idioms."
        ],
        complexity: {
          timeComplexity: "O(1) setup/teardown",
          spaceComplexity: "O(1) memory"
        }
      },
      debug: {
        issues: [
          {
            severity: "CRITICAL",
            title: "Resource & Memory Leak on Exception (RAII Violation)",
            location: "Line 24: db->executeQuery(query);",
            explanation: "If executeQuery throws std::runtime_error, stack unwinding occurs and line 26 ('delete db') is never executed. The destructor is never invoked, leaking heap memory and the open database socket.",
            suggestedFix: "Use std::unique_ptr or stack allocation following modern C++ RAII best practices."
          }
        ],
        correctedCode: `#include <iostream>
#include <memory>
#include <string>

class DatabaseConnection {
public:
    explicit DatabaseConnection(const std::string& connStr) {
        std::cout << "Connected to: " << connStr << "\\n";
    }
    ~DatabaseConnection() {
        std::cout << "Connection closed.\\n";
    }
    void executeQuery(const std::string& query) {
        if (query.empty()) throw std::runtime_error("Empty query");
        std::cout << "Executing: " << query << "\\n";
    }
};

void processData(const std::string& query) {
    // Modern C++: Exception-safe RAII with std::unique_ptr
    auto db = std::make_unique<DatabaseConnection>("db://prod:5432");
    db->executeQuery(query);
    // Destructor automatically called even if exception thrown!
}`
      },
      improve: {
        summary: "Refactored to modern C++20 using smart pointers, exception safety, and stack semantics.",
        refactoredCode: `#include <iostream>
#include <memory>
#include <string_view>

class DatabaseConnection {
public:
    explicit DatabaseConnection(std::string_view connStr) {
        std::cout << "Connected to: " << connStr << "\\n";
    }
    ~DatabaseConnection() {
        std::cout << "Connection closed.\\n";
    }
    void executeQuery(std::string_view query) {
        if (query.empty()) {
            throw std::runtime_error("Empty query string provided");
        }
        std::cout << "Executing: " << query << "\\n";
    }
};

void processData(std::string_view query) {
    // Stack allocation - cleanest RAII pattern
    DatabaseConnection db{"db://prod:5432"};
    db.executeQuery(query);
}`,
        changes: [
          "Replaced raw pointer with stack-allocated RAII object.",
          "Guaranteed destructor execution during stack unwinding on exceptions.",
          "Used std::string_view to avoid string copies."
        ]
      },
      tests: {
        framework: "Google Test (GTest)",
        testCode: `#include <gtest/gtest.h>

TEST(DatabaseConnectionTest, SuccessfullyProcessesValidQuery) {
    EXPECT_NO_THROW({
        processData("SELECT * FROM users;");
    });
}

TEST(DatabaseConnectionTest, ThrowsOnEmptyQueryWithoutLeaking) {
    EXPECT_THROW({
        processData("");
    }, std::runtime_error);
}`
      },
      complexity: {
        timeComplexity: "O(1) allocation/deallocation",
        spaceComplexity: "O(1)"
      }
    }
  }
};
