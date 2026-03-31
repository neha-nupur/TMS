const Contact = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 pt-20 transition-colors duration-300 text-center">
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-6">Contact Us</h1>
      <p className="max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-300 mb-8">
        Have questions or need support? Reach out to us anytime.
      </p>
      <form className="max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-left">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Message</label>
        <textarea className="mt-1 p-3 w-full border rounded-md dark:bg-gray-700 dark:border-gray-600 block focus:outline-none focus:ring-2 focus:ring-blue-500" rows="4"></textarea>
        <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">Send</button>
      </form>
    </div>
  );
};

export default Contact;
