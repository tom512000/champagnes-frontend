import type { APICapsule, CapsuleItem } from './types';

// Local updates of the capsule shown in the detail panel, so that it reflects an item change
// immediately without reloading the capsule.

export function upsertCapsuleItem(capsule: APICapsule, item: CapsuleItem): APICapsule {
    const exists = capsule.capsuleItems.some((current) => current.id === item.id);

    return {
        ...capsule,
        capsuleItems: exists
            ? capsule.capsuleItems.map((current) => (current.id === item.id ? { ...current, ...item } : current))
            : [...capsule.capsuleItems, item],
    };
}

export function removeCapsuleItem(capsule: APICapsule, itemId: string): APICapsule {
    return {
        ...capsule,
        capsuleItems: capsule.capsuleItems.filter((current) => current.id !== itemId),
    };
}
