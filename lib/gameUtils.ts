// Check if a number is prime
export const isPrime = (num: number): boolean => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;

  let i = 5;
  while (i * i <= num) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
    i += 6;
  }

  return true;
};

// Format time as MM:SS
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

// Calculate clue output based on type and input
export const calculateClueOutput = (
  clueType: string,
  currentTarget: number,
  input?: number
): string | number => {
  let output: string | number = "";

  switch (clueType) {
    case "Lower/Upper":
      output = input! < currentTarget ? "UPPER" : "LOWER";
      break;

    case "Sum of Digits":
      output = currentTarget
        .toString()
        .split("")
        .reduce((sum, digit) => sum + Number.parseInt(digit), 0);
      break;

    case "Is Divisible By":
      output = currentTarget % input! === 0 ? "YES" : "NO";
      break;

    case "Last Digit":
      output = currentTarget % 10;
      break;

    case "First Digit":
      output = Number.parseInt(currentTarget.toString()[0]);
      break;

    case "Is Prime":
      output = isPrime(currentTarget) ? "YES" : "NO";
      break;

    case "Modulo Result":
      output = input! > currentTarget ? -1 : currentTarget % input!;
      break;

    case "Product of Digits":
      output = currentTarget
        .toString()
        .split("")
        .reduce((product, digit) => product * Number.parseInt(digit), 1);
      break;
  }

  return output;
};
