const Spinner = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-24 gap-4">
    <div
      className="w-10 h-10 rounded-full border-4 border-gray-200 animate-spin"
      style={{ borderTopColor: '#c9a96e' }}
    />
    <p className="text-xs tracking-widest uppercase text-gray-400">{text}</p>
  </div>
);

export default Spinner;
