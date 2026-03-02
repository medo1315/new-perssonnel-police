import requests
import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from threading import Lock

# Use raw string to avoid escape sequence warnings
path = r'D:\quran\ياسر الدوسري'
error_log_file = os.path.join(path, 'failed_downloads.txt')

# Create directory if it doesn't exist
os.makedirs(path, exist_ok=True)

# Thread-safe counter for progress and printing
lock = Lock()
print_lock = Lock()  # Separate lock for printing to avoid overlaps
downloaded_count = 0
skipped_count = 0
failed_count = 0

def format_speed(bytes_per_second):
    """Format download speed in human-readable format"""
    if bytes_per_second < 1024:
        return f"{bytes_per_second:.2f} B/s"
    elif bytes_per_second < 1024 * 1024:
        return f"{bytes_per_second / 1024:.2f} KB/s"
    else:
        return f"{bytes_per_second / (1024 * 1024):.2f} MB/s"

def format_time(seconds):
    """Format time in human-readable format"""
    if seconds < 60:
        return f"{int(seconds)}s"
    elif seconds < 3600:
        mins = int(seconds / 60)
        secs = int(seconds % 60)
        return f"{mins}m {secs}s"
    else:
        hours = int(seconds / 3600)
        mins = int((seconds % 3600) / 60)
        return f"{hours}h {mins}m"

def download_surah(i):
    """Download a single surah with progress and speed tracking, includes retry logic"""
    global downloaded_count, skipped_count, failed_count
    
    filename = f'{i:03d}.mp3'
    filepath = os.path.join(path, filename)
    
    # Skip if file already exists
    if os.path.exists(filepath):
        with lock:
            skipped_count += 1
        with print_lock:
            print(f'⏭️  Skipped: {filename} (already exists)')
        return True
    
    url = f'https://server11.mp3quran.net/yasser/{filename}'
    
    # Retry logic
    max_retries = 3
    retry_delay = 1  # Initial delay in seconds
    
    for attempt in range(1, max_retries + 1):
        try:
            # Start timing and get file info
            start_time = time.time()
            response = requests.get(url, timeout=60, stream=True)
            
            if response.status_code == 200:
                # Get total file size if available
                total_size = int(response.headers.get('content-length', 0))
                downloaded_size = 0
                
                with print_lock:
                    retry_msg = f' (Attempt {attempt}/{max_retries})' if attempt > 1 else ''
                    print(f'⬇️  Downloading: {filename} ({total_size / (1024 * 1024):.2f} MB){retry_msg}...')
                
                # Download with progress and speed tracking
                with open(filepath, 'wb') as f:
                    last_update_time = start_time
                    last_downloaded_size = 0
                    
                    for chunk in response.iter_content(chunk_size=8192):
                        if chunk:
                            f.write(chunk)
                            downloaded_size += len(chunk)
                            
                            # Update progress every 0.5 seconds
                            current_time = time.time()
                            if current_time - last_update_time >= 0.5:
                                elapsed_time = current_time - start_time
                                speed = (downloaded_size - last_downloaded_size) / (current_time - last_update_time)
                                
                                if total_size > 0:
                                    progress = (downloaded_size / total_size) * 100
                                    eta = (total_size - downloaded_size) / speed if speed > 0 else 0
                                    
                                    # Create progress bar
                                    bar_length = 30
                                    filled_length = int(bar_length * downloaded_size // total_size)
                                    bar = '█' * filled_length + '░' * (bar_length - filled_length)
                                    
                                    # Single line progress with carriage return (synchronized)
                                    with print_lock:
                                        print(f'\r   [{bar}] {progress:.1f}% | {format_speed(speed)} | ETA: {format_time(eta)} ', end='', flush=True)
                                else:
                                    with print_lock:
                                        print(f'\r   {downloaded_size / (1024 * 1024):.2f} MB | {format_speed(speed)} ', end='', flush=True)
                                
                                last_update_time = current_time
                                last_downloaded_size = downloaded_size
                
                # Calculate final stats
                total_time = time.time() - start_time
                avg_speed = downloaded_size / total_time if total_time > 0 else 0
                file_size = os.path.getsize(filepath) / (1024 * 1024)  # Size in MB
                
                with lock:
                    downloaded_count += 1
                
                # Clear the progress line and print completion (synchronized)
                with print_lock:
                    print('\r' + ' ' * 100, end='\r')  # Clear the line
                    print(f'✅ Completed: {filename} ({file_size:.2f} MB) | Avg Speed: {format_speed(avg_speed)} | Time: {format_time(total_time)}')
                return True
                
            elif response.status_code == 404:
                # Don't retry 404 errors
                with lock:
                    failed_count += 1
                
                # Log error to file
                error_msg = f'{filename} - Status 404 (File not found)'
                with open(error_log_file, 'a', encoding='utf-8') as log:
                    log.write(f'{error_msg}\n')
                
                with print_lock:
                    print(f'❌ Failed: {filename} (Status: 404 - File not found)')
                return False
                
            else:
                # Retry other HTTP errors
                if attempt < max_retries:
                    with print_lock:
                        print(f'⚠️  {filename}: Status {response.status_code}, retrying in {retry_delay}s... (Attempt {attempt}/{max_retries})')
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
                else:
                    # Final failure after all retries
                    with lock:
                        failed_count += 1
                    
                    # Log error to file
                    error_msg = f'{filename} - Status {response.status_code} (Failed after {max_retries} attempts)'
                    with open(error_log_file, 'a', encoding='utf-8') as log:
                        log.write(f'{error_msg}\n')
                    
                    with print_lock:
                        print(f'❌ Failed: {filename} (Status: {response.status_code}) after {max_retries} attempts')
                    return False
                    
        except Exception as e:
            # Clean up partial download
            if os.path.exists(filepath):
                os.remove(filepath)
            
            if attempt < max_retries:
                with print_lock:
                    print(f'⚠️  {filename}: Error - {str(e)}, retrying in {retry_delay}s... (Attempt {attempt}/{max_retries})')
                time.sleep(retry_delay)
                retry_delay *= 2  # Exponential backoff
            else:
                # Final failure after all retries
                with lock:
                    failed_count += 1
                
                # Log error to file
                error_msg = f'{filename} - Error: {str(e)} (Failed after {max_retries} attempts)'
                with open(error_log_file, 'a', encoding='utf-8') as log:
                    log.write(f'{error_msg}\n')
                
                with print_lock:
                    print(f'❌ Error downloading {filename}: {str(e)} (after {max_retries} attempts)')
                return False
    
    return False

# Main execution with parallel downloads (IDM-style)
print(f'Starting download of 114 surahs to: {path}')
print(f'Using parallel downloads (max 5 concurrent connections)...\n')

with ThreadPoolExecutor(max_workers=5) as executor:
    # Submit all download tasks
    futures = {executor.submit(download_surah, i): i for i in range(1, 115)}
    
    # Wait for completion
    for future in as_completed(futures):
        future.result()

print(f'\n{"="*60}')
print(f'Download Complete!')
print(f'✅ Downloaded: {downloaded_count} files')
print(f'⏭️  Skipped: {skipped_count} files (already existed)')
print(f'❌ Failed: {failed_count} files')
print(f'{"="*60}')