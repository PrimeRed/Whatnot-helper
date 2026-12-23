// The background part. The table below is what its door answers: a
// module adds its own entries, one for each of its kinds in `types`.
import { defineBackground } from 'wxt/utils/define-background';
import { startBackground } from '@/shell';
import { entries as store, shut } from '@/store';

export default defineBackground(() => {
  startBackground({ ...store }, shut);
});
