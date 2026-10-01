import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type Props = { error?: string; success?: string };

const AdminAlert = ({ error, success }: Props) => (
  <AnimatePresence>
    {error && (
      <motion.div
        key="error"
        role="alert"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mt-6 flex items-center gap-3 border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
      >
        <AlertCircle size={18} /> {error}
      </motion.div>
    )}
    {success && (
      <motion.div
        key="success"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mt-6 flex items-center gap-3 border border-[#FACC15]/30 bg-[#FACC15]/10 px-4 py-3 text-sm text-[#FACC15]"
      >
        <CheckCircle2 size={18} /> {success}
      </motion.div>
    )}
  </AnimatePresence>
);

export default AdminAlert;