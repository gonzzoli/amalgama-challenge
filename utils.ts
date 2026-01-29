/** Generates a UUID v4. Only used as a means to identify objects uniquely
 * and avoid circular references between objects, although ids are not really being used.
 */
export default function generateUUID(): string {
  return crypto.randomUUID();
}
