import pandas as pd


# Load both datasets
true_df = pd.read_csv('true.csv')
fake_df = pd.read_csv('fake.csv')

# Add labels
true_df['label'] = 1   # 1 = true news
fake_df['label'] = 0   # 0 = fake news

# Combine both
data = pd.concat([true_df, fake_df], ignore_index=True)

# Shuffle data (optional but good)
data = data.sample(frac=1).reset_index(drop=True)

# Save as one file
data.to_csv('fake_news_dataset.csv', index=False)

print("✅ Dataset merged successfully! File saved as fake_news_dataset.csv")
