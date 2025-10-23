import { setSource } from "evcojs";
import { eventStore, projectionTable } from "./database/in-memory-database";
import {
  GET_CATALOG_STATE,
  POST_CATALOG_BOOK,
} from "./example-domain-usage/fake-http-catalog-controller";
import {
  GET_INVENTORY_STATE,
  POST_BORROW,
  POST_MARK_FOUND,
  POST_MARK_LOST,
  POST_REGISTER,
  POST_RETURN,
} from "./example-domain-usage/fake-http-inventory-controller";

setSource("https://library.evcojs.org"); //For CloudEvents.source field globally

// add a book to our catalog
await POST_CATALOG_BOOK({
  isbn: "123",
  title: "123",
  author: "123",
});

// register 2 copies
await POST_REGISTER({
  isbn: "123",
});

await POST_REGISTER({
  isbn: "123",
});

// borrow both copies
await POST_BORROW({
  isbn: "123",
});

await POST_BORROW({
  isbn: "123",
});

// return one copy
await POST_RETURN({
  isbn: "123",
});

let inventoryState = await GET_INVENTORY_STATE();
console.log("After returning 1 copy:", inventoryState); //amount 1, maxCopies 2

// Test Lost/Found functionality
console.log("\n=== Testing Lost/Found functionality ===");

// Mark one available copy as lost
await POST_MARK_LOST({
  isbn: "123",
});

inventoryState = await GET_INVENTORY_STATE();
console.log("After marking 1 available copy as lost:", inventoryState);
// Expected: amount 0, maxCopies 2, lostCopies 1

// Try to borrow when no copies available
try {
  await POST_BORROW({
    isbn: "123",
  });
} catch (e) {
  console.log("Cannot borrow - no copies available (as expected)");
}

// Find the lost copy
await POST_MARK_FOUND({
  isbn: "123",
});

inventoryState = await GET_INVENTORY_STATE();
console.log("After finding the lost copy:", inventoryState);
// Expected: amount 1, maxCopies 2, lostCopies 0

const catalogState = await GET_CATALOG_STATE();
console.log("\nfinal catalog state:", catalogState);

console.log("");
console.log("# ----------------------------------------------- #");
console.log("projections:");
console.log("# ----------------------------------------------- #");
console.log(projectionTable);

console.log("");
console.log("# ----------------------------------------------- #");
console.log("events:");
console.log("# ----------------------------------------------- #");
console.log(eventStore);
