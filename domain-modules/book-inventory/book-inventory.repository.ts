import {
  CloudEvent,
  registerEventhandler,
  registerStateLoadingFunction,
} from "evcojs";
import {
  BookProjection,
  eventStore,
  projectionTable,
} from "../../database/in-memory-database";
import {
  BookBorrowedEvent,
  BookCopyFoundEvent,
  BookCopyLostEvent,
  BookCopyRegisteredEvent,
  INVENTORY_CONTEXT,
  State,
} from "./book-inventory.model";

/**
 * Handles the event.book.copy.registered event.
 * Stores the event in the fake in-memory-database.
 * @param event the event which should be handled
 * @param state the current state of the domain, can be null
 */

function onBookRegistered(
  event: CloudEvent<BookCopyRegisteredEvent>,
  state?: State
) {
  eventStore.push({ ...event });
  updateProjection(event.data.isbn, state!);
}

/**
 * Handles the event.book.copy.borrowed event.
 * Stores the event in the fake in-memory-database.
 * @param event the event which should be handled
 * @param state the current state of the domain, can be null
 */
function onBookBorrowed(event: CloudEvent<BookBorrowedEvent>, state?: State) {
  eventStore.push({ ...event });

  updateProjection(event.data.isbn, state!);
}

/**
 * Handles the event.book.copy.returned event.
 * Stores the event in the fake in-memory-database.
 * @param event the event which should be handled
 * @param state the current state of the domain, can be null
 */
function onBookReturned(event: CloudEvent<BookBorrowedEvent>, state?: State) {
  eventStore.push({ ...event });

  updateProjection(event.data.isbn, state!);
}

/**
 * Handles the event.book.copy.lost event.
 * Stores the event in the fake in-memory-database.
 * @param event the event which should be handled
 * @param state the current state of the domain, can be null
 */
function onBookCopyLost(event: CloudEvent<BookCopyLostEvent>, state?: State) {
  eventStore.push({ ...event });

  updateProjection(event.data.isbn, state!);
}

/**
 * Handles the event.book.copy.found event.
 * Stores the event in the fake in-memory-database.
 * @param event the event which should be handled
 * @param state the current state of the domain, can be null
 */
function onBookCopyFound(event: CloudEvent<BookCopyFoundEvent>, state?: State) {
  eventStore.push({ ...event });

  updateProjection(event.data.isbn, state!);
}

/**
 * Loads the events from the fake in-memory-database, which is used for simplicity of the example.
 * In a real application you would use a real database connection here.
 * @param subjects the subjects for which the events should be loaded
 * @returns the events which are relevant for the given subjects
 */
function stateLoading(subjects: string[]): Promise<CloudEvent<any>[]> {
  //fake database ... you usually would load your events from database here
  const events = eventStore.filter((event) => subjects.includes(event.subject));
  return Promise.resolve(events);
}

function updateProjection(isbn: string, state: State) {
  const currentProjection = projectionTable.get(isbn);
  if (!currentProjection) return;
  const projection: BookProjection = {
    ...currentProjection,
    amount: state!.amount,
    maxCopies: state!.maxCopies,
    lostCopies: state!.lostCopies,
  };
  projectionTable.set(isbn, projection);
}

/**
 * Registers the eventhandlers for the events from the inventory domain.
 * These eventhandlers store the events in the fake in-memory-database.
 * Additionally registers the state loading function, which is used by the state-rebuilder to load the initial state.
 * @category Eventhandler
 */
export function registerEventhandlerAndStateloading() {
  registerEventhandler("event.book.copy.registered", onBookRegistered);
  registerEventhandler("event.book.copy.borrowed", onBookBorrowed);
  registerEventhandler("event.book.copy.returned", onBookReturned);
  registerEventhandler("event.book.copy.lost", onBookCopyLost);
  registerEventhandler("event.book.copy.found", onBookCopyFound);

  registerStateLoadingFunction(INVENTORY_CONTEXT, stateLoading);
}
